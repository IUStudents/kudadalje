import type {
	CreateQuestionBody,
	CreateReplyBody,
	DeletedReplyResponse,
	DiscussionStateBody,
	DiscussionStateResponse,
	EditQuestionBody,
	PublicQuestionRepliesResponse,
	PublicUniversityQuestionsResponse,
	Question,
	QuestionsQuery,
	Reply,
	VoteValue,
} from "../../contracts/forum.js";
import {
	BadRequestError,
	ForbiddenError,
	NotFoundError,
} from "../../lib/errors.js";
import { can, isModerator, type Role } from "../../lib/permissions.js";
import {
	toClosedQuestionNotice,
	toPublicQuestionItem,
	toPublicReplyItem,
	toQuestion,
	toQuestionLiveState,
	toReply,
	toReplyLiveState,
} from "./forum.mapper.js";
import type { ForumCachePurgeCoordinator } from "./forum.purge-outbox.js";
import type { EnqueuePurgeFn, ForumRepository } from "./forum.repository.js";

export interface Actor {
	userId: string;
	role: Role;
}

export interface WriteFeedback {
	onCacheRefreshPending?: () => void;
}

/**
 * Business rules for the forum. Every write enforces permissions server-side:
 * all authenticated roles can post and answer, moderation is
 * moderator/admin only.
 */
export class ForumService {
	constructor(
		private repo: ForumRepository,
		private purge?: ForumCachePurgeCoordinator,
	) {}

	private get enqueuePurge(): EnqueuePurgeFn | undefined {
		if (!this.purge?.isEnqueueEnabled()) return undefined;
		const coordinator = this.purge;
		return (tx, targets) => coordinator.enqueueInTransaction(tx, targets);
	}

	private async deliverPurges(
		eventIds: readonly string[],
		feedback?: WriteFeedback,
	): Promise<void> {
		if (eventIds.length === 0 || !this.purge) return;
		const { pendingRefresh } = await this.purge.deliverAfterCommit(eventIds);
		if (pendingRefresh) {
			feedback?.onCacheRefreshPending?.();
		}
	}

	async listQuestions(
		universitySlug: string,
		query: QuestionsQuery,
		viewerId?: string,
	): Promise<{
		items: Question[];
		page: number;
		pageSize: number;
		total: number;
	}> {
		const universityId = await this.repo.findUniversityIdBySlug(universitySlug);
		if (!universityId) throw new NotFoundError("University not found");

		const { items, total } = await this.repo.listQuestions(
			universityId,
			query,
			viewerId,
		);
		return {
			items: items.map(toQuestion),
			page: query.page ?? 1,
			pageSize: query.pageSize ?? 20,
			total,
		};
	}

	async createQuestion(
		universitySlug: string,
		actor: Actor,
		body: CreateQuestionBody,
		feedback?: WriteFeedback,
	): Promise<Question> {
		// Guests are denied; only member roles may post questions.
		if (!can(actor.role, "postQuestion")) {
			throw new ForbiddenError("Only members may post questions");
		}

		const universityId = await this.repo.findUniversityIdBySlug(universitySlug);
		if (!universityId) throw new NotFoundError("University not found");

		const { question, purgeEventIds } = await this.repo.createQuestion(
			universityId,
			actor.userId,
			body,
			this.enqueuePurge,
		);
		await this.deliverPurges(purgeEventIds, feedback);
		return toQuestion(question);
	}

	async getQuestion(id: string, viewerId?: string) {
		const q = await this.repo.findQuestion(id, viewerId);
		if (!q) throw new NotFoundError("Question unavailable");
		return toQuestion(q);
	}
	async manageQuestion(
		id: string,
		actor: Actor,
		edit: EditQuestionBody | null,
		feedback?: WriteFeedback,
	) {
		const { question, purgeEventIds } = await this.repo.manageQuestion(
			id,
			actor.userId,
			edit,
			this.enqueuePurge,
		);
		await this.deliverPurges(purgeEventIds, feedback);
		return toQuestion(question);
	}
	async listReplies(questionId: string, viewerId?: string): Promise<Reply[]> {
		return (await this.repo.listReplies(questionId, viewerId)).map(toReply);
	}
	async listPublicQuestions(
		universitySlug: string,
	): Promise<PublicUniversityQuestionsResponse> {
		const universityId = await this.repo.findUniversityIdBySlug(universitySlug);
		if (!universityId) throw new NotFoundError("University not found");
		const rows = await this.repo.listPublicQuestions(universityId);
		return {
			universitySlug,
			items: rows.map(toPublicQuestionItem),
		};
	}
	async listPublicReplies(
		questionId: string,
	): Promise<PublicQuestionRepliesResponse> {
		const rows = await this.repo.listPublicReplies(questionId);
		return {
			questionId,
			items: rows.map(toPublicReplyItem),
		};
	}
	async getDiscussionState(
		universitySlug: string,
		body: DiscussionStateBody,
		viewer?: Actor,
	): Promise<DiscussionStateResponse> {
		const universityId = await this.repo.findUniversityIdBySlug(universitySlug);
		if (!universityId) throw new NotFoundError("University not found");
		const { questions, replies, notices } = await this.repo.findDiscussionState(
			universityId,
			body.questionIds,
			body.replyIds,
			body.includeNotices,
			viewer?.userId,
		);
		return {
			universitySlug,
			questions: Object.fromEntries(
				questions.map((row) => [row.id, toQuestionLiveState(row, viewer)]),
			),
			replies: Object.fromEntries(
				replies.map((row) => [row.id, toReplyLiveState(row, viewer)]),
			),
			notices: notices
				.map(toClosedQuestionNotice)
				.filter(
					(notice): notice is NonNullable<typeof notice> => notice !== null,
				),
		};
	}
	async createReply(
		questionId: string,
		actor: Actor,
		body: CreateReplyBody,
		feedback?: WriteFeedback,
	): Promise<Reply> {
		if (!can(actor.role, "answerQuestion")) throw new ForbiddenError();
		const { reply, purgeEventIds } = await this.repo.createReply(
			questionId,
			actor.userId,
			body,
			this.enqueuePurge,
		);
		await this.deliverPurges(purgeEventIds, feedback);
		return toReply(reply);
	}
	async deleteReply(
		replyId: string,
		actor: Actor,
		feedback?: WriteFeedback,
	): Promise<DeletedReplyResponse> {
		if (!can(actor.role, "answerQuestion")) throw new ForbiddenError();
		const { deleted, purgeEventIds } = await this.repo.deleteReply(
			replyId,
			actor.userId,
			this.enqueuePurge,
		);
		await this.deliverPurges(purgeEventIds, feedback);
		return deleted;
	}
	vote(
		actor: Actor,
		kind: "questions" | "replies",
		id: string,
		value: VoteValue | null,
	) {
		return kind === "questions"
			? this.repo.voteQuestion(id, actor.userId, value)
			: this.repo.voteReply(id, actor.userId, value);
	}

	async reportQuestion(
		reporterId: string | null,
		questionId: string,
		reason: string,
		details?: string,
	): Promise<void> {
		await this.repo.createReport({ questionId }, reporterId, reason, details);
	}

	async reportReply(
		reporterId: string | null,
		replyId: string,
		reason: string,
		details?: string,
	): Promise<void> {
		await this.repo.createReport({ replyId }, reporterId, reason, details);
	}

	async moderate(
		actor: Actor,
		target: { questionId?: string; replyId?: string },
		action: string,
		reason?: string,
		feedback?: WriteFeedback,
	): Promise<void> {
		if (!isModerator(actor.role)) {
			throw new ForbiddenError("Moderation requires moderator or admin role");
		}

		const now = new Date();
		const patch: Record<string, unknown> = {};
		if (target.questionId) {
			switch (action) {
				case "hide":
				case "delete":
					patch.status = "hidden";
					break;
				case "unhide":
				case "approve":
					patch.status = "visible";
					break;
				case "reject":
					patch.status = "rejected";
					break;
				case "lock":
					patch.lockedAt = now;
					break;
				case "unlock":
					patch.lockedAt = null;
					break;
				case "pin":
					patch.pinnedAt = now;
					break;
				case "unpin":
					patch.pinnedAt = null;
					break;
				default:
					throw new BadRequestError(`Unknown action: ${action}`);
			}
		} else if (target.replyId) {
			switch (action) {
				case "hide":
				case "delete":
					patch.status = "hidden";
					break;
				case "unhide":
				case "approve":
					patch.status = "visible";
					break;
				case "reject":
					patch.status = "rejected";
					break;
				default:
					throw new BadRequestError(`Unknown action for reply: ${action}`);
			}
		} else {
			throw new BadRequestError("No moderation target provided");
		}

		const { purgeEventIds } = await this.repo.moderate(
			{
				moderatorId: actor.userId,
				target,
				action,
				patch,
				reason,
			},
			this.enqueuePurge,
		);
		await this.deliverPurges(purgeEventIds, feedback);
	}
}
