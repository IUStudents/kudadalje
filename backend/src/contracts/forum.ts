import { z } from "zod";
import { FORUM } from "../config/constants.js";
import { pageParamsSchema, slugSchema, uuidSchema } from "./common.js";

export const questionAuthorSchema = z.object({
	id: uuidSchema.nullable(),
	role: z
		.enum(["user", "student", "alumni", "eif", "moderator", "admin"])
		.nullable(),
	username: z.string().nullable(),
	displayName: z.string().nullable(),
});

export type QuestionAuthor = z.infer<typeof questionAuthorSchema>;

const voteValueSchema = z.union([z.literal(1), z.literal(-1)]);
export const voteResultSchema = z.object({
	score: z.number().int(),
	viewerVote: voteValueSchema.nullable(),
});
export type VoteValue = z.infer<typeof voteValueSchema>;

export const questionSchema = z.object({
	id: uuidSchema,
	universityId: uuidSchema,
	universitySlug: slugSchema,
	revision: z.number().int().positive(),
	editedAt: z.iso.datetime().nullable(),
	deletedAt: z.iso.datetime().nullable(),
	title: z.string(),
	body: z.string(),
	status: z.enum(["pending", "rejected", "visible", "hidden"]),
	replyCount: z.number().int(),
	...voteResultSchema.shape,
	author: questionAuthorSchema,
	createdAt: z.string().datetime(),
	lastActivityAt: z.string().datetime(),
	lockedAt: z.string().datetime().nullable(),
	pinnedAt: z.string().datetime().nullable(),
});

export type Question = z.infer<typeof questionSchema>;

export const replySchema = z.object({
	id: uuidSchema,
	questionId: uuidSchema,
	parentId: uuidSchema.nullable(),
	depth: z.number().int(),
	body: z.string(),
	status: z.enum(["pending", "rejected", "visible", "hidden"]),
	...voteResultSchema.shape,
	author: questionAuthorSchema,
	createdAt: z.string().datetime(),
});

export type Reply = z.infer<typeof replySchema>;

export const questionsQuerySchema = pageParamsSchema.extend({
	sort: z.enum(["recent", "active", "top"]).default("recent"),
});

export type QuestionsQuery = z.infer<typeof questionsQuerySchema>;

export const universitySlugParamsSchema = z.object({ slug: slugSchema });
export type UniversitySlugParams = z.infer<typeof universitySlugParamsSchema>;

export const questionIdParamsSchema = z.object({ id: uuidSchema });
export type QuestionIdParams = z.infer<typeof questionIdParamsSchema>;

export const replyIdParamsSchema = z.object({ id: uuidSchema });
export type ReplyIdParams = z.infer<typeof replyIdParamsSchema>;

export const deletedReplyResponseSchema = z.object({
	id: uuidSchema,
	questionId: uuidSchema,
});
export type DeletedReplyResponse = z.infer<typeof deletedReplyResponseSchema>;

export const createQuestionBodySchema = z.object({
	title: z.string().trim().min(1).max(FORUM.TITLE_MAX_LEN),
	body: z.string().trim().max(FORUM.QUESTION_MAX_LEN).default(""),
});

export const editQuestionBodySchema = createQuestionBodySchema
	.extend({
		body: z.string().trim().max(FORUM.QUESTION_MAX_LEN),
		revision: z.number().int().positive(),
	})
	.strict();
export type EditQuestionBody = z.infer<typeof editQuestionBodySchema>;
export type CreateQuestionBody = z.infer<typeof createQuestionBodySchema>;

export const createReplyBodySchema = z.object({
	body: z.string().trim().min(1).max(FORUM.REPLY_MAX_LEN),
	parentId: uuidSchema.nullish(),
});

export type CreateReplyBody = z.infer<typeof createReplyBodySchema>;

export const voteBodySchema = z.object({
	voteValue: voteValueSchema,
});

export type VoteBody = z.infer<typeof voteBodySchema>;

export const reportBodySchema = z.object({
	reason: z.enum([
		"spam",
		"harassment",
		"misinformation",
		"personal_data",
		"other",
	]),
	details: z.string().max(1000).optional(),
});

export type ReportBody = z.infer<typeof reportBodySchema>;

export const moderationActionSchema = z.object({
	action: z.enum([
		"hide",
		"unhide",
		"lock",
		"unlock",
		"pin",
		"unpin",
		"delete",
		"approve",
		"reject",
	]),
	reason: z.string().max(1000).optional(),
});

export type ModerationActionBody = z.infer<typeof moderationActionSchema>;

export const moderationQueueQuerySchema = pageParamsSchema.extend({
	status: z.enum(["pending", "rejected", "hidden"]).optional(),
});

export type ModerationQueueQuery = z.infer<typeof moderationQueueQuerySchema>;

export const DISCUSSION_STATE_MAX_IDS = 100;

export const publicForumEmptyQuerySchema = z.strictObject({});

export const publicQuestionItemSchema = z.object({
	id: uuidSchema,
	title: z.string(),
	body: z.string(),
	revision: z.number().int().positive(),
	createdAt: z.iso.datetime(),
	editedAt: z.iso.datetime().nullable(),
});

export type PublicQuestionItem = z.infer<typeof publicQuestionItemSchema>;

export const publicUniversityQuestionsResponseSchema = z.object({
	universitySlug: slugSchema,
	items: z.array(publicQuestionItemSchema),
});

export type PublicUniversityQuestionsResponse = z.infer<
	typeof publicUniversityQuestionsResponseSchema
>;

export const publicReplyItemSchema = z.object({
	id: uuidSchema,
	questionId: uuidSchema,
	parentId: uuidSchema.nullable(),
	depth: z.number().int(),
	body: z.string(),
	createdAt: z.iso.datetime(),
});

export type PublicReplyItem = z.infer<typeof publicReplyItemSchema>;

export const publicQuestionRepliesResponseSchema = z.object({
	questionId: uuidSchema,
	items: z.array(publicReplyItemSchema),
});

export type PublicQuestionRepliesResponse = z.infer<
	typeof publicQuestionRepliesResponseSchema
>;

export const discussionStateBodySchema = z
	.strictObject({
		questionIds: z.array(uuidSchema).max(DISCUSSION_STATE_MAX_IDS).default([]),
		replyIds: z.array(uuidSchema).max(DISCUSSION_STATE_MAX_IDS).default([]),
		includeNotices: z.boolean().default(false),
	})
	.superRefine((data, ctx) => {
		if (
			data.questionIds.length + data.replyIds.length >
			DISCUSSION_STATE_MAX_IDS
		) {
			ctx.addIssue({
				code: "custom",
				message: `Combined questionIds and replyIds must not exceed ${DISCUSSION_STATE_MAX_IDS}`,
			});
		}
	})
	.transform((data) => ({
		questionIds: [...new Set(data.questionIds)],
		replyIds: [...new Set(data.replyIds)],
		includeNotices: data.includeNotices,
	}));

export type DiscussionStateBody = z.infer<typeof discussionStateBodySchema>;

export const questionLiveStateSchema = z.object({
	revision: z.number().int().positive(),
	editedAt: z.iso.datetime().nullable(),
	author: questionAuthorSchema,
	...voteResultSchema.shape,
	replyCount: z.number().int().nonnegative(),
	lastActivityAt: z.iso.datetime(),
	lockedAt: z.iso.datetime().nullable(),
	pinnedAt: z.iso.datetime().nullable(),
	canEdit: z.boolean(),
	canDelete: z.boolean(),
	canReply: z.boolean(),
	canVote: z.boolean(),
});

export type QuestionLiveState = z.infer<typeof questionLiveStateSchema>;

export const replyLiveStateSchema = z.object({
	questionId: uuidSchema,
	author: questionAuthorSchema,
	...voteResultSchema.shape,
	canReply: z.boolean(),
	canVote: z.boolean(),
	canDelete: z.boolean(),
});

export type ReplyLiveState = z.infer<typeof replyLiveStateSchema>;

export const closedQuestionNoticeSchema = z.object({
	id: uuidSchema,
	createdAt: z.iso.datetime(),
	deletedAt: z.iso.datetime(),
	replyCount: z.number().int().positive(),
});

export type ClosedQuestionNotice = z.infer<typeof closedQuestionNoticeSchema>;

export const discussionStateResponseSchema = z.object({
	universitySlug: slugSchema,
	questions: z.record(uuidSchema, questionLiveStateSchema),
	replies: z.record(uuidSchema, replyLiveStateSchema),
	notices: z.array(closedQuestionNoticeSchema),
});

export type DiscussionStateResponse = z.infer<
	typeof discussionStateResponseSchema
>;
