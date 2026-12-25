import { FORUM } from "../../config/constants.js";
import type {
	CreateQuestionBody,
	CreateReplyBody,
	EditQuestionBody,
	QuestionsQuery,
	VoteValue,
} from "../../contracts/forum.js";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.js";
import {
	BadRequestError,
	ConflictError,
	ForbiddenError,
	NotFoundError,
} from "../../lib/errors.js";
import { toAppError } from "../../lib/prisma-errors.js";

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

async function lockUniversity(tx: Prisma.TransactionClient, id: string) {
	const rows = await tx.$queryRaw<
		{ id: string }[]
	>`SELECT id FROM universities WHERE id=${id}::uuid AND NOT deleted AND status='published' FOR SHARE`;
	if (!rows.length) throw new NotFoundError("University unavailable");
}

// The reply trigger updates the same question row. Take its lock before
// checking availability so a concurrent delete cannot orphan a contribution.
async function lockQuestion(tx: Prisma.TransactionClient, id: string) {
	await tx.$queryRaw`SELECT id FROM questions WHERE id=${id}::uuid FOR UPDATE`;
	const q = await tx.question.findUnique({ where: { id } });
	if (q?.status !== "visible") throw new NotFoundError("Question unavailable");
	await lockUniversity(tx, q.universityId);
	if (q.deletedAt || q.lockedAt)
		throw new ConflictError("Discussion closed", { code: "thread_closed" });
	return q;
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
	) {
		return this.prisma.$transaction(async (tx) => {
			await lockUniversity(tx, universityId);
			return tx.question.create({
				data: { universityId, authorId, title: body.title, body: body.body },
				include,
			});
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
	) {
		return this.prisma.$transaction(async (tx) => {
			const q = await lockQuestion(tx, id);
			if (q.authorId !== authorId) throw new ForbiddenError();
			const now = new Date();
			if (!edit)
				return tx.question.update({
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
			if (edit.revision !== q.revision)
				throw new ConflictError("Question changed", { code: "stale_question" });
			if (q.title.trim() === edit.title && q.body.trim() === edit.body)
				return tx.question.findUniqueOrThrow({ where: { id }, include });
			return tx.question.update({
				where: { id },
				data: {
					title: edit.title,
					body: edit.body,
					editedAt: now,
					revision: { increment: 1 },
				},
				include,
			});
		});
	}
	async listReplies(questionId: string, viewerId?: string) {
		const q = await this.prisma.question.findFirst({
			where: { id: questionId, ...readable },
			select: {
				replies: {
					where: { status: "visible" },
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
	async createReply(
		questionId: string,
		authorId: string,
		body: CreateReplyBody,
	) {
		return this.prisma.$transaction(async (tx) => {
			await lockQuestion(tx, questionId);
			let depth = 0;
			if (body.parentId) {
				const parent = await tx.reply.findFirst({
					where: { id: body.parentId, questionId, status: "visible" },
					select: { depth: true },
				});
				if (!parent || parent.depth >= FORUM.MAX_DEPTH)
					throw new BadRequestError("Invalid parent reply");
				depth = parent.depth + 1;
			}
			return tx.reply.create({
				data: {
					questionId,
					authorId,
					body: body.body,
					parentId: body.parentId ?? null,
					depth,
				},
				include: { author },
			});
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
			>`SELECT author_id FROM replies WHERE id=${replyId}::uuid AND question_id=${target.questionId}::uuid AND status='visible' FOR UPDATE`;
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

	async moderateQuestion(
		questionId: string,
		patch: Record<string, unknown>,
	): Promise<void> {
		try {
			await this.prisma.question.update({
				where: {
					id: questionId,
					...(patch.lockedAt === null ? { deletedAt: null } : {}),
				},
				data: patch,
			});
		} catch (err) {
			toAppError(err);
		}
	}

	async moderateReply(
		replyId: string,
		patch: Record<string, unknown>,
	): Promise<void> {
		try {
			await this.prisma.reply.update({ where: { id: replyId }, data: patch });
		} catch (err) {
			toAppError(err);
		}
	}

	async recordModerationAction(
		data: Prisma.ModerationActionUncheckedCreateInput,
	): Promise<void> {
		await this.prisma.moderationAction.create({ data });
	}
}
