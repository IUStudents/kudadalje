import cookie from "@fastify/cookie";
import fp from "fastify-plugin";
import { type SessionData, SessionStore } from "../lib/session-store.js";

declare module "fastify" {
	interface FastifyRequest {
		session: SessionData | null;
	}
	interface FastifyInstance {
		sessions: SessionStore;
	}
}

const COOKIE_DEFAULT = "sid";

export const sessionPlugin = fp(async (app) => {
	const cookieName = app.env.SESSION_COOKIE_NAME || COOKIE_DEFAULT;
	const secure = app.env.NODE_ENV === "production";

	await app.register(cookie, { secret: app.env.SESSION_COOKIE_NAME });

	app.decorate("sessions", new SessionStore(app.redis));

	app.decorateRequest("session", null);

	app.addHook("preHandler", async (req) => {
		const token = req.cookies[cookieName];
		req.session = token ? await app.sessions.get(token) : null;
	});

	/** Attach a session cookie to the reply. Call after sessions.create(). */
	app.decorateReply(
		"setSessionCookie",
		function (
			this: import("fastify").FastifyReply,
			token: string,
			maxAgeS: number,
		) {
			this.setCookie(cookieName, token, {
				httpOnly: true,
				secure,
				sameSite: "lax",
				path: "/",
				maxAge: maxAgeS,
			});
		},
	);
});
