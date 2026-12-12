import type {
	QuestionAuthor,
	Question as QuestionDto,
	Reply as ReplyDto,
} from "../../contracts/forum.js";
import type { Question, Reply, User } from "../../generated/prisma/client.js";

export const DELETED_USER: QuestionAuthor = {
	id: null,
	displayName: "Deleted user",
	role: "user",
};

export function toAuthor(
	user: Pick<User, "id" | "displayName" | "role"> | null,
): QuestionAuthor {
	if (!user) return DELETED_USER;
	return {
		id: user.id,
		displayName: user.displayName,
		role: user.role as QuestionAuthor["role"],
	};
}

type QuestionWithAuthor = Question & {
	author: Pick<User, "id" | "displayName" | "role"> | null;
};

type ReplyWithAuthor = Reply & {
	author: Pick<User, "id" | "displayName" | "role"> | null;
};

export function toQuestion(q: QuestionWithAuthor): QuestionDto {
	return {
		id: q.id,
		universityId: q.universityId,
		title: q.title,
		body: q.body,
		status: q.status as QuestionDto["status"],
		replyCount: q.replyCount,
		score: q.score,
		author: toAuthor(q.author),
		createdAt: q.createdAt.toISOString(),
		lastActivityAt: q.lastActivityAt.toISOString(),
		lockedAt: q.lockedAt?.toISOString() ?? null,
		pinnedAt: q.pinnedAt?.toISOString() ?? null,
	};
}

export function toReply(r: ReplyWithAuthor): ReplyDto {
	return {
		id: r.id,
		questionId: r.questionId,
		parentId: r.parentId,
		depth: r.depth,
		body: r.body,
		status: r.status as ReplyDto["status"],
		score: r.score,
		author: toAuthor(r.author),
		createdAt: r.createdAt.toISOString(),
	};
}
