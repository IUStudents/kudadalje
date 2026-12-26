import { FORUM } from "../../config/constants.js";
import type {
	CreateQuestionBody,
	CreateReplyBody,
	DeletedReplyResponse,
	EditQuestionBody,
	QuestionsQuery,
	VoteValue,
} from "../../contracts/forum.js";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.js";
import type { ForumPurgeTarget } from "../../lib/cloudflare-purge.js";
import {
	BadRequestError,
	ConflictError,
	ForbiddenError,
	NotFoundError,
} from "../../lib/errors.js";
import { toAppError } from "../../lib/prisma-errors.js";

export type EnqueuePurgeFn = (
	tx: Prisma.TransactionClient,
	targets: readonly ForumPurgeTarget[],
) => Promise<string[]>;

const published = { deleted: false, status: "published" };
const readable = {
	status: "visible",
	university: published,
	OR: [{ deletedAt: null }, { replyCount: { gt: 0 } }],
} satisfies Prisma.QuestionWhereInput;
const author = {
	select: {
		id: true,
		role: true,
		firstName: true,
		lastName: true,
		username: true,
		isDeactivated: true,
		status: true,
	},
} as const;
const include = { author, university: { select: { slug: true } } } as const;

function selection(userId: string) {
	return { where: { userId }, select: { voteValue: true } };
}
function questionInclude(viewerId?: string) {
	return {
		...include,
		...(viewerId && { questionVotes: selection(viewerId) }),
	};
}

async function lockUniversity(
	tx: Prisma.TransactionClient,
	id: string,
): Promise<string> {
	const rows = await tx.$queryRaw<
		{ id: string; slug: string }[]
	>`SELECT id, slug FROM universities WHERE id=${id}::uuid AND NOT deleted AND status='published' FOR SHARE`;
	if (!rows[0]) throw new NotFoundError("University unavailable");
	return rows[0].slug;
}

// The reply trigger updates the same question row. Take its lock before
// checking availability so a concurrent delete cannot orphan a contribution.
async function lockQuestion(tx: Prisma.TransactionClient, id: string) {
	await tx.$queryRaw`SELECT id FROM questions WHERE id=${id}::uuid FOR UPDATE`;
	const q = await tx.question.findUnique({ where: { id } });
	if (q?.status !== "visible") throw new NotFoundError("Question unavailable");
	const universitySlug = await lockUniversity(tx, q.universityId);
	if (q.deletedAt || q.lockedAt)
		throw new ConflictError("Discussion closed", { code: "thread_closed" });
	return { ...q, universitySlug };
}
export class ForumRepository {
	constructor(private prisma: PrismaClient) {}
	async findUniversityIdBySlug(slug: string) {
		const uni = await this.prisma.university.findUnique({
			where: { slug, ...published },
			select: { id: true },
		});
		return uni?.id ?? null;
	}
	async listQuestions(
		universityId: string,
		query: QuestionsQuery,
		viewerId?: string,
	) {
		const { page, pageSize, sort } = query;
		const where = { ...readable, universityId };
		const orderBy: Prisma.QuestionOrderByWithRelationInput[] =
			sort === "top"
				? [{ score: "desc" }, { createdAt: "desc" }]
				: sort === "active"
					? [{ lastActivityAt: "desc" }]
					: [{ createdAt: "desc" }];
		orderBy.push({ id: "desc" });
		const [items, total] = await this.prisma.$transaction([
			this.prisma.question.findMany({
				where,
				include: questionInclude(viewerId),
				orderBy,
				skip: (page - 1) * pageSize,
				take: pageSize,
			}),
			this.prisma.question.count({ where }),
		]);
		return { items, total };
	}
	async createQuestion(
		universityId: string,
		authorId: string,
		body: CreateQuestionBody,
		enqueuePurge?: EnqueuePurgeFn,
	) {
		return this.prisma.$transaction(async (tx) => {
			const universitySlug = await lockUniversity(tx, universityId);
			const question = await tx.question.create({
				data: { universityId, authorId, title: body.title, body: body.body },
				include,
			});
			const purgeEventIds = enqueuePurge
				? await enqueuePurge(tx, [
						{ kind: "university_questions", key: universitySlug },
					])
				: [];
			return { question, purgeEventIds };
		});
	}
	findQuestion(id: string, viewerId?: string) {
		return this.prisma.question.findFirst({
			where: { id, ...readable },
			include: questionInclude(viewerId),
		});
	}
	async manageQuestion(
		id: string,
		authorId: string,
		edit: EditQuestionBody | null,
		enqueuePurge?: EnqueuePurgeFn,
	) {
		return this.prisma.$transaction(async (tx) => {
			const q = await lockQuestion(tx, id);
			if (q.authorId !== authorId) throw new ForbiddenError();
			const now = new Date();
			if (!edit) {
				const question = await tx.question.update({
					where: { id },
					data: {
						title: "",
						body: "",
						authorId: null,
						deletedAt: now,
						lockedAt: now,
						pinnedAt: null,
						revision: { increment: 1 },
					},
					include,
				});
				const purgeEventIds = enqueuePurge
					? await enqueuePurge(tx, [
							{ kind: "university_questions", key: q.universitySlug },
						])
					: [];
				return { question, purgeEventIds };
			}
			if (edit.revision !== q.revision)
				throw new ConflictError("Question changed", { code: "stale_question" });
			if (q.title.trim() === edit.title && q.body.trim() === edit.body) {
				const question = await tx.question.findUniqueOrThrow({
					where: { id },
					include,
				});
				return { question, purgeEventIds: [] as string[] };
			}
			const question = await tx.question.update({
				where: { id },
				data: {
					title: edit.title,
					body: edit.body,
					editedAt: now,
					revision: { increment: 1 },
				},
				include,
			});
			const purgeEventIds = enqueuePurge
				? await enqueuePurge(tx, [
						{ kind: "university_questions", key: q.universitySlug },
					])
				: [];
			return { question, purgeEventIds };
		});
	}
	async listReplies(questionId: string, viewerId?: string) {
		const q = await this.prisma.question.findFirst({
			where: { id: questionId, ...readable },
			select: {
				replies: {
					where: { status: "visible", deletedAt: null },
					include: {
						author,
						...(viewerId && { replyVotes: selection(viewerId) }),
					},
					orderBy: [{ createdAt: "asc" }, { id: "asc" }],
				},
			},
		});
		if (!q) throw new NotFoundError("Question unavailable");
		return q.replies;
	}
	async listPublicQuestions(universityId: string) {
		return this.prisma.question.findMany({
			where: {
				universityId,
				status: "visible",
				deletedAt: null,
			},
			select: {
				id: true,
				title: true,
				body: true,
				revision: true,
				createdAt: true,
				editedAt: true,
			},
			orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		});
	}
	async listPublicReplies(questionId: string) {
		const q = await this.prisma.question.findFirst({
			where: { id: questionId, ...readable },
			select: {
				replies: {
					where: { status: "visible", deletedAt: null },
					select: {
						id: true,
						questionId: true,
						parentId: true,
						depth: true,
						body: true,
						createdAt: true,
					},
					orderBy: [{ createdAt: "asc" }, { id: "asc" }],
				},
			},
		});
		if (!q) throw new NotFoundError("Question unavailable");
		return q.replies;
	}
	async findDiscussionState(
		universityId: string,
		questionIds: string[],
		replyIds: string[],
		includeNotices: boolean,
		viewerId?: string,
	) {
		const [questions, replies, notices] = await Promise.all([
			questionIds.length > 0
				? this.prisma.question.findMany({
						where: {
							id: { in: questionIds },
							universityId,
							status: "visible",
							deletedAt: null,
						},
						select: {
							id: true,
							authorId: true,
							revision: true,
							editedAt: true,
							replyCount: true,
							score: true,
							lastActivityAt: true,
							lockedAt: true,
							pinnedAt: true,
							author,
							...(viewerId && { questionVotes: selection(viewerId) }),
						},
					})
				: Promise.resolve([]),
			replyIds.length > 0
				? this.prisma.reply.findMany({
						where: {
							id: { in: replyIds },
							status: "visible",
							deletedAt: null,
							question: {
								universityId,
								status: "visible",
								OR: [{ deletedAt: null }, { replyCount: { gt: 0 } }],
							},
						},
						select: {
							id: true,
							questionId: true,
							authorId: true,
							score: true,
							depth: true,
							question: {
								select: {
									lockedAt: true,
									deletedAt: true,
								},
							},
							author,
							...(viewerId && { replyVotes: selection(viewerId) }),
						},
					})
				: Promise.resolve([]),
			includeNotices
				? this.prisma.question.findMany({
						where: {
							universityId,
							status: "visible",
							deletedAt: { not: null },
							lockedAt: { not: null },
							replyCount: { gt: 0 },
						},
						select: {
							id: true,
							createdAt: true,
							deletedAt: true,
							replyCount: true,
						},
						orderBy: [{ createdAt: "desc" }, { id: "desc" }],
					})
				: Promise.resolve([]),
		]);
		return { questions, replies, notices };
	}
	async createReply(
		questionId: string,
		authorId: string,
		body: CreateReplyBody,
		enqueuePurge?: EnqueuePurgeFn,
	) {
		return this.prisma.$transaction(async (tx) => {
			const q = await lockQuestion(tx, questionId);
			let depth = 0;
			if (body.parentId) {
				const parent = await tx.reply.findFirst({
					where: {
						id: body.parentId,
						questionId: q.id,
						status: "visible",
						deletedAt: null,
					},
					select: { depth: true },
				});
				if (!parent || parent.depth >= FORUM.MAX_DEPTH)
					throw new BadRequestError("Invalid parent reply");
				depth = parent.depth + 1;
			}
			const reply = await tx.reply.create({
				data: {
					questionId: q.id,
					authorId,
					body: body.body,
					parentId: body.parentId ?? null,
					depth,
				},
				include: { author },
			});
			const purgeEventIds = enqueuePurge
				? await enqueuePurge(tx, [{ kind: "question_replies", key: q.id }])
				: [];
			return { reply, purgeEventIds };
		});
	}
	async deleteReply(
		replyId: string,
		authorId: string,
		enqueuePurge?: EnqueuePurgeFn,
	): Promise<{ deleted: DeletedReplyResponse; purgeEventIds: string[] }> {
		return this.prisma.$transaction(async (tx) => {
			const target = await tx.reply.findUnique({
				where: { id: replyId },
				select: { questionId: true },
			});
			if (!target) throw new NotFoundError("Reply unavailable");

			// Lock order matches createReply/voteReply: Question FOR UPDATE -> University FOR SHARE -> Reply FOR UPDATE.
			await tx.$queryRaw`SELECT id FROM questions WHERE id=${target.questionId}::uuid FOR UPDATE`;
			const q = await tx.question.findUnique({
				where: { id: target.questionId },
				select: {
					id: true,
					universityId: true,
					status: true,
					deletedAt: true,
					replyCount: true,
					acceptedReplyId: true,
				},
			});
			// Allow reply authors to delete their own replies even when the question is locked or author-deleted.
			if (
				q?.status !== "visible" ||
				(q.deletedAt !== null && q.replyCount <= 0)
			) {
				throw new NotFoundError("Reply unavailable");
			}
			await lockUniversity(tx, q.universityId);

			const [reply] = await tx.$queryRaw<
				{
					id: string;
					author_id: string | null;
					status: string;
					deleted_at: Date | null;
				}[]
			>`SELECT id, author_id, status, deleted_at FROM replies WHERE id=${replyId}::uuid AND question_id=${q.id}::uuid FOR UPDATE`;
			if (reply?.status !== "visible" || reply.deleted_at !== null) {
				throw new NotFoundError("Reply unavailable");
			}
			if (reply.author_id !== authorId) {
				throw new ForbiddenError();
			}

			const now = new Date();
			await tx.reply.update({
				where: { id: reply.id },
				data: {
					deletedAt: now,
					authorId: null,
					body: "",
					status: "hidden",
				},
			});
			if (q.acceptedReplyId === reply.id) {
				await tx.question.update({
					where: { id: q.id },
					data: { acceptedReplyId: null },
				});
			}

			const purgeEventIds = enqueuePurge
				? await enqueuePurge(tx, [{ kind: "question_replies", key: q.id }])
				: [];
			return {
				deleted: { id: reply.id, questionId: q.id },
				purgeEventIds,
			};
		});
	}
	voteQuestion(
		questionId: string,
		userId: string,
		voteValue: VoteValue | null,
	) {
		return this.prisma.$transaction(async (tx) => {
			const q = await lockQuestion(tx, questionId);
			if (q.authorId === userId)
				throw new ForbiddenError("Cannot vote on your own question");
			const key = { questionId, userId };
			if (voteValue === null) await tx.questionVote.deleteMany({ where: key });
			else
				await tx.questionVote.upsert({
					where: { questionId_userId: key },
					create: { ...key, voteValue },
					update: { voteValue },
				});
			// PostgreSQL applies the score delta on insert, change and removal.
			const { score } = await tx.question.findUniqueOrThrow({
				where: { id: questionId },
				select: { score: true },
			});
			return { score, viewerVote: voteValue };
		});
	}

	voteReply(replyId: string, userId: string, voteValue: VoteValue | null) {
		return this.prisma.$transaction(async (tx) => {
			const target = await tx.reply.findUnique({
				where: { id: replyId },
				select: { questionId: true },
			});
			if (!target) throw new NotFoundError("Reply unavailable");
			await lockQuestion(tx, target.questionId);
			const [reply] = await tx.$queryRaw<
				{ author_id: string | null }[]
			>`SELECT author_id FROM replies WHERE id=${replyId}::uuid AND question_id=${target.questionId}::uuid AND status='visible' AND deleted_at IS NULL FOR UPDATE`;
			if (!reply) throw new NotFoundError("Reply unavailable");
			if (reply.author_id === userId)
				throw new ForbiddenError("Cannot vote on your own reply");
			const key = { replyId, userId };
			if (voteValue === null) await tx.replyVote.deleteMany({ where: key });
			else
				await tx.replyVote.upsert({
					where: { replyId_userId: key },
					create: { ...key, voteValue },
					update: { voteValue },
				});
			const { score } = await tx.reply.findUniqueOrThrow({
				where: { id: replyId },
				select: { score: true },
			});
			return { score, viewerVote: voteValue };
		});
	}

	async createReport(
		target: { questionId?: string; replyId?: string },
		reporterId: string | null,
		reason: string,
		details?: string,
	): Promise<void> {
		try {
			await this.prisma.postReport.create({
				data: {
					questionId: target.questionId ?? null,
					replyId: target.replyId ?? null,
					reporterId,
					reason,
					details: details ?? null,
				},
			});
		} catch (err) {
			toAppError(err);
		}
	}

	async moderate(
		input: {
			moderatorId: string;
			target: { questionId?: string; replyId?: string };
			action: string;
			patch: Record<string, unknown>;
			reason?: string | undefined;
		},
		enqueuePurge?: EnqueuePurgeFn,
	): Promise<{ purgeEventIds: string[] }> {
		try {
			return await this.prisma.$transaction(async (tx) => {
				if (input.target.questionId) {
					const [q] = await tx.$queryRaw<
						{
							id: string;
							university_id: string;
							status: string;
							deleted_at: Date | null;
						}[]
					>`SELECT id, university_id, status, deleted_at FROM questions WHERE id=${input.target.questionId}::uuid FOR UPDATE`;
					if (!q) throw new NotFoundError("Record not found");
					if (input.patch.lockedAt === null && q.deleted_at !== null) {
						throw new NotFoundError("Record not found");
					}
					const uni = await tx.university.findUnique({
						where: { id: q.university_id },
						select: { slug: true },
					});
					if (!uni) throw new NotFoundError("University unavailable");

					await tx.question.update({
						where: { id: q.id },
						data: input.patch,
					});
					await tx.moderationAction.create({
						data: {
							questionId: q.id,
							replyId: null,
							moderatorId: input.moderatorId,
							action: input.action,
							reason: input.reason ?? null,
						},
					});

					const nextStatus =
						typeof input.patch.status === "string"
							? input.patch.status
							: q.status;
					const visibilityChanged =
						(q.status === "visible") !== (nextStatus === "visible");
					// Hiding/restoring a question affects both the question feed F(slug)
					// and accessibility of its replies R(questionId).
					const purgeEventIds =
						visibilityChanged && enqueuePurge
							? await enqueuePurge(tx, [
									{ kind: "university_questions", key: uni.slug },
									{ kind: "question_replies", key: q.id },
								])
							: [];
					return { purgeEventIds };
				}

				if (input.target.replyId) {
					const targetReply = await tx.reply.findUnique({
						where: { id: input.target.replyId },
						select: { questionId: true },
					});
					if (!targetReply) throw new NotFoundError("Record not found");

					await tx.$queryRaw`SELECT id FROM questions WHERE id=${targetReply.questionId}::uuid FOR UPDATE`;
					const [reply] = await tx.$queryRaw<
						{
							id: string;
							question_id: string;
							status: string;
							deleted_at: Date | null;
						}[]
					>`SELECT id, question_id, status, deleted_at FROM replies WHERE id=${input.target.replyId}::uuid AND question_id=${targetReply.questionId}::uuid FOR UPDATE`;
					// Guard against restoring or mutating an author-erased reply.
					if (!reply || reply.deleted_at !== null) {
						throw new NotFoundError("Record not found");
					}

					await tx.reply.update({
						where: { id: reply.id, deletedAt: null },
						data: input.patch,
					});
					await tx.moderationAction.create({
						data: {
							questionId: null,
							replyId: reply.id,
							moderatorId: input.moderatorId,
							action: input.action,
							reason: input.reason ?? null,
						},
					});

					const nextStatus =
						typeof input.patch.status === "string"
							? input.patch.status
							: reply.status;
					const visibilityChanged =
						(reply.status === "visible") !== (nextStatus === "visible");
					const purgeEventIds =
						visibilityChanged && enqueuePurge
							? await enqueuePurge(tx, [
									{ kind: "question_replies", key: reply.question_id },
								])
							: [];
					return { purgeEventIds };
				}

				throw new BadRequestError("No moderation target provided");
			});
		} catch (err) {
			toAppError(err);
		}
	}
}
