import { FORUM } from "../../config/constants.js";
import type {
	CreateQuestionBody,
	CreateReplyBody,
	Question,
	QuestionsQuery,
	Reply,
} from "../../contracts/forum.js";
import {
	BadRequestError,
	ForbiddenError,
	NotFoundError,
} from "../../lib/errors.js";
import { can, isModerator, type Role } from "../../lib/permissions.js";
import { toQuestion, toReply } from "./forum.mapper.js";
import type { ForumRepository } from "./forum.repository.js";

export interface Actor {
	userId: string;
	role: Role;
}

/**
 * Business rules for the forum. Every write enforces permissions server-side:
 * guests cannot post, answering requires student|alumni|eif, moderation is
 * moderator/admin only.
 */
export class ForumService {
	constructor(private repo: ForumRepository) {}

	async listQuestions(
		universitySlug: string,
		query: QuestionsQuery,
	): Promise<{
		items: Question[];
		page: number;
		pageSize: number;
		total: number;
	}> {
		const universityId = await this.repo.findUniversityIdBySlug(universitySlug);
		if (!universityId) throw new NotFoundError("University not found");

		const { items, total } = await this.repo.listQuestions(universityId, query);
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
	): Promise<Question> {
		// Guests are denied; only member roles may post questions.
		if (!can(actor.role, "postQuestion")) {
			throw new ForbiddenError("Only members may post questions");
		}

		const universityId = await this.repo.findUniversityIdBySlug(universitySlug);
		if (!universityId) throw new NotFoundError("University not found");

		const question = await this.repo.createQuestion(
			universityId,
			actor.userId,
			body,
		);
		return toQuestion(question);
	}

	async listReplies(questionId: string): Promise<Reply[]> {
		const question = await this.repo.findQuestion(questionId);
		if (!question) throw new NotFoundError("Question not found");
		const replies = await this.repo.listReplies(questionId);
		return replies.map(toReply);
	}

	async createReply(
		questionId: string,
		actor: Actor,
		body: CreateReplyBody,
	): Promise<Reply> {
		if (!can(actor.role, "answerQuestion")) {
			throw new ForbiddenError("Only members may answer questions");
		}

		const question = await this.repo.findQuestion(questionId);
		if (!question) throw new NotFoundError("Question not found");
		if (question.lockedAt) throw new ForbiddenError("Question is locked");

		let depth = 0;
		if (body.parentId) {
			const parent = await this.repo.findParentReply(body.parentId);
			if (!parent || parent.questionId !== questionId) {
				throw new BadRequestError(
					"Parent reply does not belong to this question",
				);
			}
			depth = parent.depth + 1;
			if (depth > FORUM.MAX_DEPTH) {
				throw new BadRequestError(`Maximum reply depth is ${FORUM.MAX_DEPTH}`);
			}
		}

		const reply = await this.repo.createReply(
			questionId,
			actor.userId,
			body,
			depth,
		);
		return toReply(reply);
	}

	async voteQuestion(
		actor: Actor,
		questionId: string,
		voteValue: 1 | -1,
	): Promise<void> {
		const question = await this.repo.findQuestion(questionId);
		if (!question) throw new NotFoundError("Question not found");
		await this.repo.upsertQuestionVote(questionId, actor.userId, voteValue);
	}

	async voteReply(
		actor: Actor,
		replyId: string,
		voteValue: 1 | -1,
	): Promise<void> {
		await this.repo.upsertReplyVote(replyId, actor.userId, voteValue);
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
	): Promise<void> {
		if (!isModerator(actor.role)) {
			throw new ForbiddenError("Moderation requires moderator or admin role");
		}

		const now = new Date();
		if (target.questionId) {
			const patch: Record<string, unknown> = {};
			switch (action) {
				case "hide":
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
				case "delete":
					patch.status = "hidden";
					break;
				default:
					throw new BadRequestError(`Unknown action: ${action}`);
			}
			await this.repo.moderateQuestion(target.questionId, patch);
		} else if (target.replyId) {
			const patch: Record<string, unknown> = {};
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
			await this.repo.moderateReply(target.replyId, patch);
		} else {
			throw new BadRequestError("No moderation target provided");
		}

		await this.repo.recordModerationAction({
			questionId: target.questionId ?? null,
			replyId: target.replyId ?? null,
			moderatorId: actor.userId,
			action,
			reason: reason ?? null,
		});
	}
}
