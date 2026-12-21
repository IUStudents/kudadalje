import { z } from "zod";
import { localeSchema, uuidSchema } from "./common.js";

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
