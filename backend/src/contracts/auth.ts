import { z } from "zod";
import { localeSchema, uuidSchema } from "./common.js";

/** Roles accepted at registration: the two public roles only. */
export const signupRoleSchema = z.enum(["user", "student"]);
export type SignupRole = z.infer<typeof signupRoleSchema>;

export const passwordSchema = z
	.string()
	.min(8, "password must be at least 8 characters")
	.max(128)
	.regex(/[A-Z]/, "password must include at least one uppercase letter")
	.regex(/[a-z]/, "password must include at least one lowercase letter")
	.regex(/[0-9]/, "password must include at least one number")
	.regex(
		/[\p{P}\p{S}]/u,
		"password must include at least one special character",
	);

export const usernameSchema = z
	.string()
	.regex(
		/^[A-Za-z0-9_]{3,16}$/,
		"username must be 3-16 letters, digits or underscores",
	);

export const registerBodySchema = z
	.object({
		username: z.string().trim().pipe(usernameSchema),
		email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
		password: passwordSchema,
		firstName: z.string().trim().min(1).max(50),
		lastName: z.string().trim().min(1).max(50),
		role: signupRoleSchema,
		locale: localeSchema,
		termsAccepted: z.literal(true),
		termsVersion: z.string().trim().min(1).max(32),
	})
	.strip();

export type RegisterBody = z.infer<typeof registerBodySchema>;

export const loginBodySchema = z.object({
	identifier: z.string().min(3).max(254),
	password: z.string().min(8).max(128),
	rememberMe: z.boolean().default(false),
	locale: localeSchema.optional(),
});

export type LoginBody = z.infer<typeof loginBodySchema>;

export const verifyEmailBodySchema = z.object({
	token: z.string().min(1).max(256),
});
export const verifyEmailResponseSchema = z.object({
	verified: z.literal(true),
});
export const resendVerificationBodySchema = z.object({
	email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});
export const resendVerificationResponseSchema = z.object({
	accepted: z.literal(true),
});

export type VerifyEmailBody = z.infer<typeof verifyEmailBodySchema>;
export type ResendVerificationBody = z.infer<
	typeof resendVerificationBodySchema
>;

export const sessionUserSchema = z.object({
	id: uuidSchema,
	username: z.string(),
	email: z.email(),
	firstName: z.string(),
	lastName: z.string(),
	role: z.enum(["user", "student", "alumni", "eif", "moderator", "admin"]),
	locale: localeSchema,
	avatarUrl: z.string().nullable(),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

export const registerResponseSchema = z.object({
	user: sessionUserSchema,
	verificationRequired: z.boolean(),
	emailDelivery: z.enum(["sent", "failed", "not_required"]),
});

export type RegisterResponse = z.infer<typeof registerResponseSchema>;

export const meResponseSchema = z.object({
	user: sessionUserSchema,
});

export const localeCookieBodySchema = z.object({
	locale: localeSchema,
});

export const localeCookieResponseSchema = z.object({
	locale: localeSchema.nullable(),
});

export type MeResponse = z.infer<typeof meResponseSchema>;

export const authResponseSchema = z.object({
	user: sessionUserSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
