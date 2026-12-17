import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
	authResponseSchema,
	loginBodySchema,
	meResponseSchema,
	registerBodySchema,
} from "../../contracts/auth.js";
import { UnauthorizedError } from "../../lib/errors.js";
import { AUTH_TOKEN_TTL_S } from "../../lib/session-store.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";

export const authRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	typed.post(
		"/register",
		{
			schema: { body: registerBodySchema },
		},
		async (req, reply) => {
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
			);
			await svc.register(req.body, {
				ip: req.ip,
				...(req.headers["user-agent"] !== undefined
					? { ua: req.headers["user-agent"] }
					: {}),
			});
			return reply.redirect("/signup/verification", 303);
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
			);
			const result = await svc.login(req.body, {
				ip: req.ip,
				...(req.headers["user-agent"] !== undefined
					? { ua: req.headers["user-agent"] }
					: {}),
			});
			reply.setSessionCookie(result.sessionToken, result.sessionMaxAgeS);
			await reply.setCookie("auth_token", result.sessionAuthToken, {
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

	typed.post(
		"/logout",
		{
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const token = req.cookies[req.server.env.SESSION_COOKIE_NAME];
			if (token) {
				const svc = new AuthService(
					new AuthRepository(req.server.prisma),
					req.server.sessions,
				);
				await svc.logout(token);
			}
			await reply.clearCookie(req.server.env.SESSION_COOKIE_NAME, {
				path: "/",
			});
			await reply.clearCookie("auth_token", { path: "/" });
			return reply.redirect("/", 303);
		},
	);

	typed.get(
		"/me",
		{
			schema: { response: { 200: meResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const session = req.session;
			if (!session) throw new UnauthorizedError();
			const svc = new AuthService(
				new AuthRepository(req.server.prisma),
				req.server.sessions,
			);
			const user = await svc.me(session.userId);
			return { user };
		},
	);
};
