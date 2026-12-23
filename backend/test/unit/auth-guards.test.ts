import cookie from "@fastify/cookie";
import Fastify from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authRoutes } from "../../src/modules/auth/auth.routes.js";
import { authGuardsPlugin } from "../../src/plugins/auth-guards.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const dependencies = vi.hoisted(() => ({
	principal: vi.fn(),
	revoke: vi.fn(),
}));

vi.mock("../../src/modules/auth/auth.repository.js", () => ({
	AuthRepository: class {
		findPrincipalById = dependencies.principal;
	},
}));

const principal = (overrides: Record<string, unknown> = {}) => ({
	id: "user-1",
	role: "student",
	status: "active",
	emailVerified: false,
	isDeactivated: false,
	...overrides,
});

async function buildGuardApp(envOverrides: Record<string, string> = {}) {
	const app = Fastify({ logger: false });
	app.setValidatorCompiler(validatorCompiler);
	app.setSerializerCompiler(serializerCompiler);
	app.decorate("env", {
		NODE_ENV: "test",
		DATABASE_URL: "postgresql://test:test@localhost:5432/test",
		REDIS_URL: "redis://localhost:6379",
		EMAIL_VERIFICATION_ENABLED: "true",
		SESSION_COOKIE_NAME: "sid",
		...envOverrides,
	} as never);
	app.decorate("prisma", {} as never);
	app.decorate("sessions", { revoke: dependencies.revoke } as never);
	await app.register(cookie);
	await app.register(errorHandlerPlugin);
	app.decorateRequest("session", null);
	app.decorateRequest("principal", null);
	app.decorateRequest("userRole", null);
	app.addHook("preHandler", async (req) => {
		if (req.cookies.sid) {
			req.session = {
				id: "test-session-hash-123456",
				userId: "user-1",
				createdAt: 1,
				lastActivityAt: 1,
				absExp: 9999999999,
				ttlS: 3600,
			};
		}
	});
	await app.register(authGuardsPlugin);
	app.get("/protected", { preHandler: [app.requireAuth] }, async (req) => ({
		principal: req.principal,
		role: req.userRole,
	}));
	app.get(
		"/moderator",
		{ preHandler: [app.requireRole(["moderator", "admin"])] },
		async () => ({ ok: true }),
	);
	app.get(
		"/catalog-write",
		{ preHandler: [app.requireCapability("manageCatalog")] },
		async () => ({ ok: true }),
	);
	return app;
}

async function protectedRequest(
	app: Awaited<ReturnType<typeof buildGuardApp>>,
	url = "/protected",
) {
	return app.inject({ url, headers: { cookie: "sid=session-token" } });
}

describe("authenticated principal guards", () => {
	afterEach(() => {
		dependencies.principal.mockReset();
		dependencies.revoke.mockReset().mockResolvedValue(undefined);
	});

	it("rejects a missing session", async () => {
		const app = await buildGuardApp();
		const response = await app.inject("/protected");
		expect(response.statusCode).toBe(401);
		expect(response.json().code).toBe("unauthorized");
		await app.close();
	});

	it("loads the active database principal and role", async () => {
		dependencies.principal.mockResolvedValue(principal());
		const app = await buildGuardApp();
		const response = await protectedRequest(app);
		expect(response.statusCode).toBe(200);
		expect(response.json()).toMatchObject({
			principal: {
				userId: "user-1",
				role: "student",
				status: "active",
				emailVerified: false,
				isDeactivated: false,
			},
			role: "student",
		});
		await app.close();
	});

	it.each([
		["pending", { status: "pending" }],
		["suspended", { status: "suspended" }],
		["deactivated", { isDeactivated: true }],
		["deleted", null],
		["invalid role", { role: "owner" }],
	] as const)("rejects and revokes a %s session", async (_name, row) => {
		dependencies.principal.mockResolvedValue(
			row === null ? null : principal(row),
		);
		const app = await buildGuardApp();
		const response = await protectedRequest(app);
		expect(response.statusCode).toBe(401);
		expect(response.json().code).toBe("session_account_inactive");
		expect(dependencies.revoke).toHaveBeenCalledWith("session-token");
		await app.close();
	});

	it("allows pending users when email verification is disabled", async () => {
		dependencies.principal.mockResolvedValue(principal({ status: "pending" }));
		const app = await buildGuardApp({ EMAIL_VERIFICATION_ENABLED: "false" });
		const response = await protectedRequest(app);
		expect(response.statusCode).toBe(200);
		expect(response.json().role).toBe("student");
		await app.close();
	});

	it("allows active unverified users", async () => {
		dependencies.principal.mockResolvedValue(
			principal({ emailVerified: false }),
		);
		const app = await buildGuardApp();
		const response = await protectedRequest(app);
		expect(response.statusCode).toBe(200);
		await app.close();
	});

	it("uses the database role for role and capability guards", async () => {
		dependencies.principal.mockResolvedValue(principal({ role: "moderator" }));
		const app = await buildGuardApp();
		expect((await protectedRequest(app, "/moderator")).statusCode).toBe(200);
		expect((await protectedRequest(app, "/catalog-write")).statusCode).toBe(
			200,
		);
		dependencies.principal.mockResolvedValue(principal({ role: "student" }));
		expect((await protectedRequest(app, "/moderator")).statusCode).toBe(403);
		expect((await protectedRequest(app, "/catalog-write")).statusCode).toBe(
			403,
		);
		expect(dependencies.principal).toHaveBeenCalledTimes(4);
		await app.close();
	});
});

describe("logout escape hatch", () => {
	it("revokes stale-account sessions and clears both cookies", async () => {
		const app = Fastify({ logger: false });
		app.setValidatorCompiler(validatorCompiler);
		app.setSerializerCompiler(serializerCompiler);
		const revoke = vi.fn().mockResolvedValue(undefined);
		app.decorate("env", {
			NODE_ENV: "test",
			DATABASE_URL: "postgresql://test:test@localhost:5432/test",
			REDIS_URL: "redis://localhost:6379",
			EMAIL_VERIFICATION_ENABLED: "true",
			SESSION_COOKIE_NAME: "sid",
		} as never);
		app.decorate("prisma", {} as never);
		app.decorate("sessions", { revoke } as never);
		await app.register(cookie);
		await app.register(errorHandlerPlugin);
		await app.register(authGuardsPlugin);
		await app.register(authRoutes, { prefix: "/api/auth" });

		const response = await app.inject({
			method: "POST",
			url: "/api/auth/logout",
			headers: { cookie: "sid=session-token; auth_token=refresh-token" },
		});
		expect(response.statusCode).toBe(303);
		expect(revoke).toHaveBeenCalledWith("session-token");
		expect(response.headers["set-cookie"]).toEqual(
			expect.arrayContaining([
				expect.stringContaining("sid=;"),
				expect.stringContaining("auth_token=;"),
			]),
		);
		await app.close();
	});

	it("does not fail a public route because of a stale cookie", async () => {
		const app = await buildGuardApp();
		app.get("/public", async () => ({ ok: true }));
		const response = await app.inject({
			url: "/public",
			headers: { cookie: "sid=stale" },
		});
		expect(response.statusCode).toBe(200);
		expect(dependencies.principal).not.toHaveBeenCalled();
		await app.close();
	});
});
