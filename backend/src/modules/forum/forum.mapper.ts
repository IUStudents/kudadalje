import type {
	QuestionAuthor,
	Question as QuestionDto,
	Reply as ReplyDto,
} from "../../contracts/forum.js";
import type { Question, Reply, User } from "../../generated/prisma/client.js";

type Author = Pick<
	User,
	| "id"
	| "role"
	| "username"
	| "firstName"
	| "lastName"
	| "isDeactivated"
	| "status"
>;
export function toAuthor(user: Author | null): QuestionAuthor {
	if (!user || user.isDeactivated || user.status === "suspended")
		return { id: null, role: null, username: null, displayName: null };
	const initial = Array.from(user.lastName.trim())[0];
	return {
		id: user.id,
		role: user.role as QuestionAuthor["role"],
		username: user.username,
		displayName: [user.firstName.trim(), initial ? `${initial}.` : ""]
			.filter(Boolean)
			.join(" "),
	};
}
type Selection = { voteValue: number }[];
function selected(votes?: Selection) {
	const value = votes?.[0]?.voteValue;
	return value === 1 || value === -1 ? value : null;
}
type ReplyWithAuthor = Reply & {
	author: Author | null;
	replyVotes?: Selection;
};
export function toQuestion(
	q: Question & {
		questionVotes?: Selection;
		author: Author | null;
		university: { slug: string };
	},
): QuestionDto {
	return {
		id: q.id,
		universityId: q.universityId,
		universitySlug: q.university.slug,
		revision: q.revision,
		editedAt: q.editedAt?.toISOString() ?? null,
		deletedAt: q.deletedAt?.toISOString() ?? null,
		title: q.title,
		body: q.body,
		status: q.status as QuestionDto["status"],
		replyCount: q.replyCount,
		score: q.score,
		viewerVote: selected(q.questionVotes),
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
		viewerVote: selected(r.replyVotes),
		author: toAuthor(r.author),
		createdAt: r.createdAt.toISOString(),
	};
}
