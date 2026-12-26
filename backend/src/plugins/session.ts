import cookie from "@fastify/cookie";
import fp from "fastify-plugin";
import { isPublicCacheRoute } from "../lib/public-cache.js";
import {
	AUTH_TOKEN_TTL_S,
	type SessionData,
	SessionStore,
} from "../lib/session-store.js";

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
	const secure =
		app.env.SESSION_COOKIE_SECURE === undefined
			? app.env.NODE_ENV === "production"
			: app.env.SESSION_COOKIE_SECURE === "true";

	// Session credentials are random opaque tokens, validated against Redis hashes.
	// Cookies are not signed; the public cookie name must not be used as a secret.
	await app.register(cookie);

	app.decorate("sessions", new SessionStore(app.redis));

	app.decorateRequest("session", null);
	app.decorateRequest("principal", null);
	app.decorateRequest("userRole", null);

	app.addHook("preHandler", async (req, reply) => {
		// Readiness and canonical public cache GETs must not depend on optional
		// browser session credentials or emit Set-Cookie on stray cookies.
		if (
			req.routeOptions.url === "/health" ||
			isPublicCacheRoute(req.method, req.routeOptions.url)
		)
			return;
		const token = req.cookies[cookieName];
		const authToken = req.cookies.auth_token;
		const session = token ? await app.sessions.get(token, authToken) : null;
		req.session = session;
		if (session && token) {
			reply.setCookie(cookieName, token, {
				httpOnly: true,
				secure,
				sameSite: "lax",
				path: "/",
				maxAge: session.ttlS,
			});
		}
		if (session?.authToken) {
			reply.setCookie("auth_token", session.authToken, {
				httpOnly: true,
				secure,
				sameSite: "lax",
				path: "/",
				maxAge: AUTH_TOKEN_TTL_S,
			});
		}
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
