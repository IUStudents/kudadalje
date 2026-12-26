import { FORUM } from "../../config/constants.js";
import type {
	ClosedQuestionNotice,
	PublicQuestionItem,
	PublicReplyItem,
	QuestionAuthor,
	Question as QuestionDto,
	QuestionLiveState,
	Reply as ReplyDto,
	ReplyLiveState,
} from "../../contracts/forum.js";
import type { Question, Reply, User } from "../../generated/prisma/client.js";
import { can, type Role } from "../../lib/permissions.js";
import type { ForumRepository } from "./forum.repository.js";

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

type PublicQuestionRow = Awaited<
	ReturnType<ForumRepository["listPublicQuestions"]>
>[number];
type PublicReplyRow = Awaited<
	ReturnType<ForumRepository["listPublicReplies"]>
>[number];
type DiscussionStateRows = Awaited<
	ReturnType<ForumRepository["findDiscussionState"]>
>;

export function toPublicQuestionItem(
	row: PublicQuestionRow,
): PublicQuestionItem {
	return {
		id: row.id,
		title: row.title,
		body: row.body,
		revision: row.revision,
		createdAt: row.createdAt.toISOString(),
		editedAt: row.editedAt?.toISOString() ?? null,
	};
}

export function toPublicReplyItem(row: PublicReplyRow): PublicReplyItem {
	return {
		id: row.id,
		questionId: row.questionId,
		parentId: row.parentId,
		depth: row.depth,
		body: row.body,
		createdAt: row.createdAt.toISOString(),
	};
}

export function toQuestionLiveState(
	row: DiscussionStateRows["questions"][number],
	viewer?: { userId: string; role: Role },
): QuestionLiveState {
	const open = row.lockedAt === null;
	const isOwner = !!viewer && row.authorId === viewer.userId;
	const canAnswer = !!viewer && can(viewer.role, "answerQuestion");
	return {
		revision: row.revision,
		editedAt: row.editedAt?.toISOString() ?? null,
		author: toAuthor(row.author),
		score: row.score,
		viewerVote: selected(row.questionVotes),
		replyCount: row.replyCount,
		lastActivityAt: row.lastActivityAt.toISOString(),
		lockedAt: row.lockedAt?.toISOString() ?? null,
		pinnedAt: row.pinnedAt?.toISOString() ?? null,
		canEdit: open && isOwner,
		canDelete: open && isOwner,
		canReply: open && canAnswer,
		canVote: !!viewer && open && !isOwner,
	};
}

export function toReplyLiveState(
	row: DiscussionStateRows["replies"][number],
	viewer?: { userId: string; role: Role },
): ReplyLiveState {
	const open =
		row.question.lockedAt === null && row.question.deletedAt === null;
	const isOwner = !!viewer && row.authorId === viewer.userId;
	const canAnswer = !!viewer && can(viewer.role, "answerQuestion");
	return {
		questionId: row.questionId,
		author: toAuthor(row.author),
		score: row.score,
		viewerVote: selected(row.replyVotes),
		canReply: open && canAnswer && row.depth < FORUM.MAX_DEPTH,
		canVote: !!viewer && open && !isOwner,
		canDelete: isOwner,
	};
}

export function toClosedQuestionNotice(
	row: DiscussionStateRows["notices"][number],
): ClosedQuestionNotice | null {
	if (!row.deletedAt || row.replyCount <= 0) return null;
	return {
		id: row.id,
		createdAt: row.createdAt.toISOString(),
		deletedAt: row.deletedAt.toISOString(),
		replyCount: row.replyCount,
	};
}
