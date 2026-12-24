import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
	authResponseSchema,
	localeCookieBodySchema,
	localeCookieResponseSchema,
	loginBodySchema,
	meResponseSchema,
	registerBodySchema,
	registerResponseSchema,
	resendVerificationBodySchema,
	resendVerificationResponseSchema,
	verifyEmailBodySchema,
	verifyEmailResponseSchema,
} from "../../contracts/auth.js";
import {
	verifyEmailChangeBodySchema,
	verifyEmailChangeResponseSchema,
} from "../../contracts/users.js";
import { UnauthorizedError } from "../../lib/errors.js";
import { createMailClient } from "../../lib/mail.js";
import { AUTH_TOKEN_TTL_S } from "../../lib/session-store.js";
import { UsersRepository } from "../users/users.repository.js";
import { UsersService } from "../users/users.service.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";

const LOCALE_COOKIE_MAX_AGE_S = 31_536_000;

function localeCookieOptions(
	req: import("fastify").FastifyRequest,
): import("@fastify/cookie").CookieSerializeOptions {
	return {
		httpOnly: true,
		secure:
			req.server.env.SESSION_COOKIE_SECURE === undefined
				? req.server.env.NODE_ENV === "production"
				: req.server.env.SESSION_COOKIE_SECURE === "true",
		sameSite: "lax",
		path: "/",
		maxAge: LOCALE_COOKIE_MAX_AGE_S,
	};
}

export const authRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	typed.post(
		"/register",
		{
			schema: {
				body: registerBodySchema,
				response: { 201: registerResponseSchema },
			},
		},
		async (req, reply) => {
			const mail = createMailClient(req.server.env);
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
				{
					verificationEnabled:
						req.server.env.EMAIL_VERIFICATION_ENABLED === "true",
					...(req.server.env.APP_PUBLIC_URL
						? { publicUrl: req.server.env.APP_PUBLIC_URL }
						: {}),
					sendVerificationEmail: (message) =>
						mail.sendVerificationEmail(message),
					logMailFailure: () =>
						req.log.warn(
							{ event: "verification_email_failed" },
							"registration email delivery failed",
						),
				},
			);
			const result = await svc.register(req.body, {
				ip: req.ip,
				...(req.headers["user-agent"] !== undefined
					? { ua: req.headers["user-agent"] }
					: {}),
			});
			return reply.code(201).send(result);
		},
	);

	typed.post(
		"/verify-email",
		{
			config: { rateLimit: { max: 1, timeWindow: "1 minute" } },
			schema: {
				body: verifyEmailBodySchema,
				response: { 200: verifyEmailResponseSchema },
			},
		},
		async (req) => {
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
			);
			return svc.verifyEmail(req.body);
		},
	);

	typed.post(
		"/verify-email-change",
		{
			config: { rateLimit: { max: 1, timeWindow: "1 minute" } },
			schema: {
				body: verifyEmailChangeBodySchema,
				response: { 200: verifyEmailChangeResponseSchema },
			},
		},
		async (req) => {
			const svc = new UsersService(new UsersRepository(req.server.prisma));
			return svc.verifyEmailChange(req.body.token);
		},
	);

	typed.post(
		"/resend-verification",
		{
			config: { rateLimit: { max: 1, timeWindow: "1 minute" } },
			schema: {
				body: resendVerificationBodySchema,
				response: { 202: resendVerificationResponseSchema },
			},
		},
		async (req, reply) => {
			const mail = createMailClient(req.server.env);
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
				{
					verificationEnabled:
						req.server.env.EMAIL_VERIFICATION_ENABLED === "true",
					...(req.server.env.APP_PUBLIC_URL
						? { publicUrl: req.server.env.APP_PUBLIC_URL }
						: {}),
					sendVerificationEmail: (message) =>
						mail.sendVerificationEmail(message),
					logMailFailure: () =>
						req.log.warn(
							{ event: "verification_email_failed" },
							"verification resend email delivery failed",
						),
				},
			);
			return reply.code(202).send(await svc.resendVerification(req.body));
		},
	);

	typed.post(
		"/login",
		{
			schema: {
				body: loginBodySchema,
				response: { 200: authResponseSchema },
			},
		},
		async (req, reply) => {
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
				{
					verificationEnabled:
						req.server.env.EMAIL_VERIFICATION_ENABLED === "true",
				},
			);
			const result = await svc.login(req.body, {
				ip: req.ip,
				...(req.headers["user-agent"] !== undefined
					? { ua: req.headers["user-agent"] }
					: {}),
			});
			reply.setSessionCookie(result.sessionToken, result.sessionMaxAgeS);
			reply.setCookie(
				req.server.env.LOCALE_COOKIE_NAME,
				req.body.locale ?? result.user.locale,
				localeCookieOptions(req),
			);
			reply.setCookie("auth_token", result.sessionAuthToken, {
				httpOnly: true,
				secure:
					req.server.env.SESSION_COOKIE_SECURE === undefined
						? req.server.env.NODE_ENV === "production"
						: req.server.env.SESSION_COOKIE_SECURE === "true",
				sameSite: "lax",
				path: "/",
				maxAge: AUTH_TOKEN_TTL_S,
			});
			return { user: result.user };
		},
	);

	typed.get(
		"/locale",
		{
			schema: { response: { 200: localeCookieResponseSchema } },
		},
		async (req) => {
			const value = req.cookies[req.server.env.LOCALE_COOKIE_NAME];
			const locale: "bs" | "en" | null =
				value === "bs" ? "bs" : value === "en" ? "en" : null;
			return { locale };
		},
	);

	typed.post(
		"/locale",
		{
			schema: {
				body: localeCookieBodySchema,
				response: { 200: localeCookieResponseSchema },
			},
		},
		async (req, reply) => {
			reply.setCookie(
				req.server.env.LOCALE_COOKIE_NAME,
				req.body.locale,
				localeCookieOptions(req),
			);
			return { locale: req.body.locale };
		},
	);

	typed.post("/logout", async (req, reply) => {
		const token = req.cookies[req.server.env.SESSION_COOKIE_NAME];
		if (!token) throw new UnauthorizedError();
		const svc = new AuthService(
			new AuthRepository(req.server.prisma),
			req.server.sessions,
		);
		await svc.logout(token);
		reply.clearCookie(req.server.env.SESSION_COOKIE_NAME, {
			path: "/",
		});
		reply.clearCookie("auth_token", { path: "/" });
		return reply.redirect("/", 303);
	});

	typed.get(
		"/me",
		{
			schema: { response: { 200: meResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = req.principal;
			if (!principal) throw new UnauthorizedError();
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
			);
			const user = await svc.me(principal.userId);
			return { user };
		},
	);
};
