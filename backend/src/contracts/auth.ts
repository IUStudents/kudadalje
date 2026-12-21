import { z } from "zod";
import { localeSchema, uuidSchema } from "./common.js";

/** Roles accepted at registration: the two public roles only. */
export const signupRoleSchema = z.enum(["user", "student"]);
export type SignupRole = z.infer<typeof signupRoleSchema>;

const allowedSignupEmailDomains = new Set([
	"students.ius.edu.ba",
	"gmail.com",
	"hotmail.com",
	"icloud.com",
	"outlook.com",
	"unsa.ba",
	"ibu.edu.ba",
]);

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

export const registerBodySchema = z.object({
	username: usernameSchema,
	email: z
		.email()
		.max(254)
		.refine(
			(email) =>
				allowedSignupEmailDomains.has(
					email.slice(email.lastIndexOf("@") + 1).toLowerCase(),
				),
			"email domain is not allowed",
		),
	password: passwordSchema,
	firstName: z.string().min(1).max(50),
	lastName: z.string().min(1).max(50),
	role: signupRoleSchema,
	locale: localeSchema.default("bs"),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;

export const loginBodySchema = z.object({
	identifier: z.string().min(3).max(254),
	password: z.string().min(8).max(128),
	rememberMe: z.boolean().default(false),
});

export type LoginBody = z.infer<typeof loginBodySchema>;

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

export const meResponseSchema = z.object({
	user: sessionUserSchema,
});

export type MeResponse = z.infer<typeof meResponseSchema>;

export const authResponseSchema = z.object({
	user: sessionUserSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
