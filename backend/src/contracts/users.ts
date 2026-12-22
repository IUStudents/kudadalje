import { z } from "zod";
import { localeSchema, pageParamsSchema, uuidSchema } from "./common.js";

export const profileSchema = z.object({
	id: uuidSchema,
	username: z.string(),
	email: z.string().email(),
	firstName: z.string(),
	lastName: z.string(),
	role: z.enum(["user", "student", "alumni", "eif", "moderator", "admin"]),
	locale: localeSchema,
	avatarUrl: z.string().nullable(),
	bio: z.string().nullable(),
	universityId: uuidSchema.nullable(),
	facultyId: uuidSchema.nullable(),
	programId: uuidSchema.nullable(),
	graduationYear: z.number().int().nullable(),
	emailVerified: z.boolean(),
	createdAt: z.string().datetime(),
});

export type Profile = z.infer<typeof profileSchema>;

export const updateProfileBodySchema = z.object({
	avatarUrl: z.string().url().nullable().optional(),
	bio: z.string().max(500).nullable().optional(),
	locale: localeSchema.optional(),
	universityId: uuidSchema.nullable().optional(),
	facultyId: uuidSchema.nullable().optional(),
	programId: uuidSchema.nullable().optional(),
	graduationYear: z.number().int().min(1926).max(2100).nullable().optional(),
});

export type UpdateProfileBody = z.infer<typeof updateProfileBodySchema>;

export const savedQuizStateSchema = z.object({
	quizResults: z.array(
		z.object({
			id: z.string(),
			createdAt: z.string().datetime(),
			hollandCode: z.string(),
			quizVersion: z.number().int(),
		}),
	),
});

export type SavedQuizState = z.infer<typeof savedQuizStateSchema>;

export const userMeResponseSchema = z.object({
	profile: profileSchema,
	savedQuiz: savedQuizStateSchema,
});

export type UserMeResponse = z.infer<typeof userMeResponseSchema>;

const dashboardStatusSchema = z.enum(["visible", "pending"]);
const dashboardAuthorSchema = z.object({
	id: uuidSchema.nullable(),
	role: profileSchema.shape.role,
});

export const dashboardPostSchema = z.object({
	id: uuidSchema,
	universityId: uuidSchema,
	universitySlug: z.string(),
	title: z.string(),
	body: z.string(),
	status: dashboardStatusSchema,
	replyCount: z.number().int(),
	score: z.number().int(),
	author: dashboardAuthorSchema,
	createdAt: z.string().datetime(),
	lastActivityAt: z.string().datetime(),
	lockedAt: z.string().datetime().nullable(),
	pinnedAt: z.string().datetime().nullable(),
});
export type DashboardPost = z.infer<typeof dashboardPostSchema>;

export const dashboardReplySchema = z.object({
	id: uuidSchema,
	questionId: uuidSchema,
	parentId: uuidSchema.nullable(),
	depth: z.number().int(),
	body: z.string(),
	status: dashboardStatusSchema,
	score: z.number().int(),
	author: dashboardAuthorSchema,
	createdAt: z.string().datetime(),
	question: z.object({
		id: uuidSchema,
		title: z.string(),
		universitySlug: z.string(),
	}),
});
export type DashboardReply = z.infer<typeof dashboardReplySchema>;

export const dashboardBookmarkSchema = z.object({
	type: z.enum(["university", "faculty", "program"]),
	id: uuidSchema,
	name: z.string(),
	universitySlug: z.string(),
	facultySlug: z.string().nullable(),
	programSlug: z.string().nullable(),
	createdAt: z.string().datetime(),
});
export type DashboardBookmark = z.infer<typeof dashboardBookmarkSchema>;

function paginatedSchema<T extends z.ZodType>(item: T) {
	return z.object({
		items: z.array(item),
		page: z.number().int(),
		pageSize: z.number().int(),
		total: z.number().int(),
	});
}

export const dashboardPostsResponseSchema =
	paginatedSchema(dashboardPostSchema);
export const dashboardRepliesResponseSchema =
	paginatedSchema(dashboardReplySchema);
export const dashboardBookmarksResponseSchema = paginatedSchema(
	dashboardBookmarkSchema,
);
export const dashboardQuerySchema = pageParamsSchema;
export const dashboardBookmarksQuerySchema = pageParamsSchema.extend({
	locale: localeSchema.default("bs"),
});
export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
export type DashboardBookmarksQuery = z.infer<
	typeof dashboardBookmarksQuerySchema
>;
export type PaginatedDashboardPosts = z.infer<
	typeof dashboardPostsResponseSchema
>;
export type PaginatedDashboardReplies = z.infer<
	typeof dashboardRepliesResponseSchema
>;
export type PaginatedDashboardBookmarks = z.infer<
	typeof dashboardBookmarksResponseSchema
>;
