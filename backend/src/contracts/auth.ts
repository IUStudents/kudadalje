import { z } from "zod";
import { localeSchema, uuidSchema } from "./common.js";

/** Roles accepted at registration: the four public roles only. */
export const signupRoleSchema = z.enum(["user", "student", "alumni", "eif"]);
export type SignupRole = z.infer<typeof signupRoleSchema>;

export const passwordSchema = z
	.string()
	.min(8, "password must be at least 8 characters")
	.max(128);

export const usernameSchema = z
	.string()
	.regex(
		/^[A-Za-z0-9_]{3,30}$/,
		"username must be 3-30 letters, digits or underscores",
	);

export const registerBodySchema = z.object({
	username: usernameSchema,
	email: z.string().email().max(254),
	password: passwordSchema,
	firstName: z.string().min(1).max(50),
	lastName: z.string().min(1).max(50),
	displayName: z.string().min(1).max(101),
	role: signupRoleSchema,
	locale: localeSchema.default("bs"),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;

export const loginBodySchema = z.object({
	identifier: z.string().min(3).max(254),
	password: z.string().min(8).max(128),
});

export type LoginBody = z.infer<typeof loginBodySchema>;

export const sessionUserSchema = z.object({
	id: uuidSchema,
	username: z.string(),
	email: z.string().email(),
	displayName: z.string(),
	firstName: z.string(),
	lastName: z.string(),
	role: z.enum(["user", "student", "alumni", "eif", "moderator", "admin"]),
	locale: localeSchema,
	avatarUrl: z.string().nullable(),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

export const meResponseSchema = z.object({
	user: sessionUserSchema,
});

export type MeResponse = z.infer<typeof meResponseSchema>;

export const authResponseSchema = z.object({
	user: sessionUserSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
