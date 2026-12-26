import type {
	CreateQuestionBody,
	CreateReplyBody,
	EditQuestionBody,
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
import { toQuestion, toReply } from "./forum.mapper.js";
import type { ForumRepository } from "./forum.repository.js";

export interface Actor {
	userId: string;
	role: Role;
}

/**
 * Business rules for the forum. Every write enforces permissions server-side:
 * all authenticated roles can post and answer, moderation is
 * moderator/admin only.
 */
export class ForumService {
	constructor(private repo: ForumRepository) {}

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

	async getQuestion(id: string, viewerId?: string) {
		const q = await this.repo.findQuestion(id, viewerId);
		if (!q) throw new NotFoundError("Question unavailable");
		return toQuestion(q);
	}
	async manageQuestion(
		id: string,
		actor: Actor,
		edit: EditQuestionBody | null,
	) {
		return toQuestion(await this.repo.manageQuestion(id, actor.userId, edit));
	}
	async listReplies(questionId: string, viewerId?: string): Promise<Reply[]> {
		return (await this.repo.listReplies(questionId, viewerId)).map(toReply);
	}
	async createReply(
		questionId: string,
		actor: Actor,
		body: CreateReplyBody,
	): Promise<Reply> {
		if (!can(actor.role, "answerQuestion")) throw new ForbiddenError();
		return toReply(await this.repo.createReply(questionId, actor.userId, body));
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
