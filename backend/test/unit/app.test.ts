import Fastify from "fastify";
import fp from "fastify-plugin";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { sessionPlugin } from "../../src/plugins/session.js";

const dependencies = vi.hoisted(() => ({
	query: vi.fn(),
	ping: vi.fn(),
}));
vi.mock("../../src/plugins/prisma.js", () => ({
	prismaPlugin: fp(async (app) => {
		app.decorate("prisma", { $queryRaw: dependencies.query } as never);
	}),
}));
vi.mock("../../src/plugins/redis.js", () => ({
	redisPlugin: fp(async (app) => {
		app.decorate("redis", { ping: dependencies.ping } as never);
	}),
}));

import { buildApp } from "../../src/app.js";

const env = {
	NODE_ENV: "test",
	DATABASE_URL: "postgresql://test:test@localhost:5432/test",
	REDIS_URL: "redis://localhost:6379",
};
let app: Awaited<ReturnType<typeof buildApp>> | undefined;
beforeEach(() => {
	dependencies.query.mockReset().mockResolvedValue([{ "?column?": 1 }]);
	dependencies.ping.mockReset().mockResolvedValue("PONG");
});
afterEach(async () => {
	await app?.close();
});

describe("deployment bootstrap", () => {
	it("registers a readiness endpoint backed by both dependencies", async () => {
		app = await buildApp(env);
		const response = await app.inject("/health");
		expect(response.statusCode).toBe(200);
		expect(response.json()).toEqual({ status: "ok" });
		expect(dependencies.query).toHaveBeenCalledOnce();
		expect(dependencies.ping).toHaveBeenCalledOnce();
	});

	it.each(["query", "ping"] as const)(
		"returns 503 without leaking %s failures",
		async (dependency) => {
			dependencies[dependency].mockRejectedValue(
				new Error("secret connection string"),
			);
			app = await buildApp(env);
			const response = await app.inject({
				url: "/health",
				headers: { cookie: "sid=opaque-cookie" },
			});
			expect(response.statusCode).toBe(503);
			expect(response.json()).toEqual({ status: "unavailable" });
			expect(response.body).not.toContain("secret");
		},
	);

	it("registers the complete auth and dashboard acceptance matrix", async () => {
		app = await buildApp(env);
		for (const [method, url] of [
			["GET", "/api/auth/me"],
			["POST", "/api/auth/login"],
			["POST", "/api/auth/logout"],
			["POST", "/api/auth/register"],
			["POST", "/api/auth/verify-email"],
			["POST", "/api/auth/resend-verification"],
			["GET", "/api/users/me"],
			["PATCH", "/api/users/me"],
			["GET", "/api/users/me/posts"],
			["GET", "/api/users/me/replies"],
			["GET", "/api/users/me/bookmarks"],
			["POST", "/api/quiz/recommendations"],
			["GET", "/api/catalog/programs/:uni/:faculty/:program"],
		] as const)
			expect(app.hasRoute({ method, url })).toBe(true);
		expect(app.hasRoute({ method: "GET", url: "/api/users/users/me" })).toBe(
			false,
		);
		expect(
			app.hasRoute({ method: "GET", url: "/api/users/me/quiz-results" }),
		).toBe(false);
		const response = await app.inject("/api/auth/me");
		expect(response.statusCode).toBe(401);
	});

	it("accepts program slugs up to the database limit", async () => {
		dependencies.query.mockResolvedValue([]);
		app = await buildApp(env);
		const url = (length: number) =>
			`/api/catalog/programs/unsa/ff/${"a".repeat(length)}`;
		expect((await app.inject(url(120))).statusCode).toBe(404);
		expect((await app.inject(url(121))).statusCode).toBe(414);
	});

	it.each([
		["production", undefined, true],
		["production", "false", false],
		["test", undefined, false],
		["test", "true", true],
	] as const)(
		"uses the configured cookie security for %s / %s",
		async (mode, secure, expected) => {
			app = Fastify({ logger: false });
			app.decorate(
				"env",
				loadEnv({
					...env,
					NODE_ENV: mode,
					...(secure ? { SESSION_COOKIE_SECURE: secure } : {}),
				}),
			);
			app.decorate("redis", {} as never);
			await app.register(sessionPlugin);
			app.get("/cookie-test", async (_request, reply) => {
				reply.setSessionCookie("opaque-test-token", 60);
				return { ok: true };
			});
			const response = await app.inject("/cookie-test");
			const cookie = response.cookies.find((value) => value.name === "sid");
			expect(cookie?.secure ?? false).toBe(expected);
		},
	);

	it("rejects missing credentials before connecting", () => {
		expect(() => loadEnv({})).toThrow("DATABASE_URL");
		expect(() => loadEnv({ ...env, SESSION_COOKIE_SECURE: "no" })).toThrow(
			"SESSION_COOKIE_SECURE",
		);
	});
});
