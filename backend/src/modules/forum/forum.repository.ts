import type {
	CreateQuestionBody,
	CreateReplyBody,
	QuestionsQuery,
} from "../../contracts/forum.js";
import type {
	Prisma,
	PrismaClient,
	Question,
	Reply,
	User,
} from "../../generated/prisma/client.js";
import { toAppError } from "../../lib/prisma-errors.js";

export type QuestionRow = Question & {
	author: Pick<User, "id" | "displayName" | "role"> | null;
};
export type ReplyRow = Reply & {
	author: Pick<User, "id" | "displayName" | "role"> | null;
};

/** The only place that touches Prisma for the forum module. */
export class ForumRepository {
	constructor(private prisma: PrismaClient) {}

	async findUniversityIdBySlug(slug: string): Promise<string | null> {
		const uni = await this.prisma.university.findUnique({
			where: { slug, deleted: false },
			select: { id: true },
		});
		return uni?.id ?? null;
	}

	async listQuestions(
		universityId: string,
		query: QuestionsQuery,
	): Promise<{ items: QuestionRow[]; total: number }> {
		const page = Math.max(1, query.page ?? 1);
		const pageSize = Math.min(query.pageSize ?? 20, 100);
		const skip = (page - 1) * pageSize;

		const orderBy =
			query.sort === "top"
				? [{ score: "desc" as const }, { createdAt: "desc" as const }]
				: query.sort === "active"
					? [{ lastActivityAt: "desc" as const }, { id: "desc" as const }]
					: [{ createdAt: "desc" as const }, { id: "desc" as const }];

		const [items, total] = await this.prisma.$transaction([
			this.prisma.question.findMany({
				where: { universityId, status: "visible" },
				include: {
					author: { select: { id: true, displayName: true, role: true } },
				},
				orderBy,
				skip,
				take: pageSize,
			}),
			this.prisma.question.count({
				where: { universityId, status: "visible" },
			}),
		]);

		return { items, total };
	}

	async createQuestion(
		universityId: string,
		authorId: string,
		body: CreateQuestionBody,
	): Promise<QuestionRow> {
		try {
			return await this.prisma.question.create({
				data: {
					universityId,
					authorId,
					title: body.title,
					body: body.body,
					status: "visible",
				},
				include: {
					author: { select: { id: true, displayName: true, role: true } },
				},
			});
		} catch (err) {
			toAppError(err);
		}
	}

	async findQuestion(id: string): Promise<Question | null> {
		return this.prisma.question.findUnique({ where: { id } });
	}

	async listReplies(questionId: string): Promise<ReplyRow[]> {
		return this.prisma.reply.findMany({
			where: { questionId, status: "visible" },
			include: {
				author: { select: { id: true, displayName: true, role: true } },
			},
			orderBy: [{ createdAt: "asc" }, { id: "asc" }],
		});
	}

	async findParentReply(parentId: string): Promise<Reply | null> {
		return this.prisma.reply.findUnique({ where: { id: parentId } });
	}

	async createReply(
		questionId: string,
		authorId: string,
		body: CreateReplyBody,
		depth: number,
	): Promise<ReplyRow> {
		try {
			return await this.prisma.reply.create({
				data: {
					questionId,
					authorId,
					parentId: body.parentId ?? null,
					depth,
					body: body.body,
					status: "visible",
				},
				include: {
					author: { select: { id: true, displayName: true, role: true } },
				},
			});
		} catch (err) {
			toAppError(err);
		}
	}

	async upsertQuestionVote(
		questionId: string,
		userId: string,
		voteValue: 1 | -1,
	): Promise<void> {
		try {
			await this.prisma.questionVote.upsert({
				where: { questionId_userId: { questionId, userId } },
				create: { questionId, userId, voteValue },
				update: { voteValue },
			});
		} catch (err) {
			toAppError(err);
		}
	}

	async upsertReplyVote(
		replyId: string,
		userId: string,
		voteValue: 1 | -1,
	): Promise<void> {
		try {
			await this.prisma.replyVote.upsert({
				where: { replyId_userId: { replyId, userId } },
				create: { replyId, userId, voteValue },
				update: { voteValue },
			});
		} catch (err) {
			toAppError(err);
		}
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
				where: { id: questionId },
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
