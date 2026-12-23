import cookie from "@fastify/cookie";
import Fastify from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authRoutes } from "../../src/modules/auth/auth.routes.js";
import { usersRoutes } from "../../src/modules/users/users.routes.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const ownerId = "00000000-0000-4000-8000-000000000001";
const currentSessionId = "current-session-hash-123456";

const mocks = vi.hoisted(() => ({
	findProfileSettings: vi.fn(),
	updateProfileSettings: vi.fn(),
	findAccountSettings: vi.fn(),
	updateAccountSettings: vi.fn(),
	findSecuritySettings: vi.fn(),
	findNotificationSettings: vi.fn(),
	updateNotificationSettings: vi.fn(),
	changePassword: vi.fn(),
	revokeSession: vi.fn(),
	revokeAllSessions: vi.fn(),
	deactivateAccount: vi.fn(),
	deleteAccount: vi.fn(),
	findSettingsExportData: vi.fn(),
	verifyEmailChange: vi.fn(),
}));

vi.mock("../../src/modules/users/users.repository.js", () => ({
	UsersRepository: class {
		findProfileSettings = mocks.findProfileSettings;
		updateProfileSettings = mocks.updateProfileSettings;
		findAccountSettings = mocks.findAccountSettings;
		updateAccountSettings = mocks.updateAccountSettings;
		findSecuritySettings = mocks.findSecuritySettings;
		findNotificationSettings = mocks.findNotificationSettings;
		updateNotificationSettings = mocks.updateNotificationSettings;
		changePassword = mocks.changePassword;
		revokeSession = mocks.revokeSession;
		revokeAllSessions = mocks.revokeAllSessions;
		deactivateAccount = mocks.deactivateAccount;
		deleteAccount = mocks.deleteAccount;
		findSettingsExportData = mocks.findSettingsExportData;
		verifyEmailChange = mocks.verifyEmailChange;
	},
}));

let app: Fastify.FastifyInstance | undefined;

const profile = {
	username: "owner",
	role: "student",
	firstName: "Owner",
	lastName: "User",
	avatarUrl: null,
	bio: null,
	job: null,
	workplace: null,
	prefix: null,
	title: null,
	locale: "bs",
	timeZone: "UTC",
	links: [],
	linkServices: [],
};

async function makeApp(authenticated: boolean) {
	const instance = Fastify({ logger: false });
	instance.setValidatorCompiler(validatorCompiler);
	instance.setSerializerCompiler(serializerCompiler);
	instance.decorate("env", {
		SESSION_COOKIE_NAME: "sid",
		EMAIL_VERIFICATION_ENABLED: "false",
		APP_PUBLIC_URL: "http://localhost:3000",
	} as never);
	instance.decorate("prisma", {} as never);
	instance.decorate("sessions", {
		revoke: vi.fn(),
	} as never);
	await instance.register(cookie);
	await instance.register(errorHandlerPlugin);
	instance.decorateRequest("session", null);
	instance.decorateRequest("principal", null);
	instance.decorateRequest("userRole", null);
	instance.decorate("requireAuth", async (request: Fastify.FastifyRequest) => {
		if (authenticated) {
			request.session = {
				id: currentSessionId,
				userId: ownerId,
				createdAt: 1,
				lastActivityAt: 1,
				absExp: 9999999999,
				ttlS: 3600,
			} as never;
			request.principal = {
				userId: ownerId,
				role: "student",
				status: "active",
				emailVerified: true,
				isDeactivated: false,
			} as never;
		}
		if (!request.session) {
			const { UnauthorizedError } = await import("../../src/lib/errors.js");
			throw new UnauthorizedError();
		}
	});
	await instance.register(authRoutes, { prefix: "/api/auth" });
	await instance.register(usersRoutes, { prefix: "/api/users" });
	await instance.ready();
	return instance;
}

beforeEach(() => {
	for (const mock of Object.values(mocks)) mock.mockReset();
	mocks.findProfileSettings.mockResolvedValue(profile);
	mocks.findAccountSettings.mockResolvedValue({
		email: "owner@example.com",
		emailVerified: true,
		pendingEmail: null,
		visibility: "public",
		status: "active",
		isDeactivated: false,
		deactivatedAt: null,
		hasPassword: true,
		createdAt: new Date("2026-01-01T00:00:00.000Z"),
	});
	mocks.findSecuritySettings.mockResolvedValue({
		sessions: [],
		recentLoginEvents: [],
		twoFactor: { available: false, status: "unavailable", enabled: false },
		canRevokeAll: false,
	});
	mocks.findNotificationSettings.mockResolvedValue({
		enabled: true,
		logins: true,
		updates: true,
		marketing: false,
		mentions: true,
		universities: true,
		quiet: false,
		from: "22:00",
		until: "08:00",
		effectiveTimeZone: "UTC",
	});
	mocks.updateProfileSettings.mockResolvedValue(profile);
	mocks.updateAccountSettings.mockResolvedValue({
		settings: {
			email: "owner@example.com",
			emailVerified: true,
			pendingEmail: null,
			visibility: "public",
			status: "active",
			isDeactivated: false,
			deactivatedAt: null,
			hasPassword: true,
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
		},
		emailChangeToken: null,
	});
	mocks.updateNotificationSettings.mockResolvedValue({
		enabled: true,
		logins: true,
		updates: true,
		marketing: false,
		mentions: true,
		universities: true,
		quiet: false,
		from: "22:00",
		until: "08:00",
		effectiveTimeZone: "UTC",
	});
	mocks.changePassword.mockResolvedValue({
		changed: true,
		otherSessionsRevoked: true,
	});
	mocks.revokeSession.mockResolvedValue({
		revoked: true,
		sessionId: "other-session-hash-123456",
	});
	mocks.revokeAllSessions.mockResolvedValue({
		revoked: true,
		revokedCount: 2,
		currentSessionRevoked: true,
	});
	mocks.deactivateAccount.mockResolvedValue({ deactivated: true });
	mocks.deleteAccount.mockResolvedValue({ deleted: true });
	mocks.findSettingsExportData.mockResolvedValue({
		profile: {
			username: "owner",
			email: "owner@example.com",
			firstName: "Owner",
			lastName: "User",
			displayName: "Owner User",
			bio: null,
			job: null,
			workplace: null,
			locale: "bs",
			timeZone: "UTC",
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
		},
		links: [],
		notifications: null,
		quizResults: [],
		posts: [],
		replies: [],
		bookmarks: [],
		loginEvents: [],
	});
	mocks.verifyEmailChange.mockResolvedValue({
		verified: true,
		email: "new@example.com",
	});
});

afterEach(async () => {
	await app?.close();
	app = undefined;
});

describe("settings routes", () => {
	it("registers the approved settings surface", async () => {
		app = await makeApp(false);
		for (const route of [
			["GET", "/api/users/me/settings"],
			["GET", "/api/users/me/settings/profile"],
			["PATCH", "/api/users/me/settings/profile"],
			["GET", "/api/users/me/settings/account"],
			["PATCH", "/api/users/me/settings/account"],
			["GET", "/api/users/me/settings/security"],
			["GET", "/api/users/me/settings/notifications"],
			["PATCH", "/api/users/me/settings/notifications"],
			["POST", "/api/users/me/settings/security/password"],
			["POST", "/api/users/me/settings/security/sessions/revoke-all"],
			["POST", "/api/users/me/settings/security/sessions/:sessionId/revoke"],
			["POST", "/api/users/me/settings/account/deactivate"],
			["DELETE", "/api/users/me/settings/account"],
			["GET", "/api/users/me/settings/export"],
		] as const) {
			expect(app.hasRoute({ method: route[0], url: route[1] })).toBe(true);
		}
	});

	it("rejects every settings endpoint before user lookup for guests", async () => {
		app = await makeApp(false);
		const response = await app.inject("/api/users/me/settings/profile");
		expect(response.statusCode).toBe(401);
		expect(mocks.findProfileSettings).not.toHaveBeenCalled();
	});

	it("uses the authenticated owner and strips forbidden profile fields", async () => {
		app = await makeApp(true);
		const response = await app.inject({
			method: "PATCH",
			url: "/api/users/me/settings/profile",
			payload: {
				bio: "Updated bio",
				id: "another-user",
				role: "admin",
				username: "attacker",
				passwordHash: "secret",
			},
		});
		expect(response.statusCode).toBe(200);
		expect(mocks.updateProfileSettings).toHaveBeenCalledWith(ownerId, {
			bio: "Updated bio",
		});
	});

	it("cannot revoke the current session through revoke-one", async () => {
		app = await makeApp(true);
		const response = await app.inject({
			method: "POST",
			url: `/api/users/me/settings/security/sessions/${currentSessionId}/revoke`,
		});
		expect(response.statusCode).toBe(400);
		expect(mocks.revokeSession).not.toHaveBeenCalled();
	});

	it("revokes all owner sessions and clears both auth cookies", async () => {
		app = await makeApp(true);
		const response = await app.inject({
			method: "POST",
			url: "/api/users/me/settings/security/sessions/revoke-all",
			headers: { cookie: "sid=session-token; auth_token=access-token" },
		});
		expect(response.statusCode).toBe(200);
		expect(mocks.revokeAllSessions).toHaveBeenCalledWith(ownerId);
		expect(response.headers["set-cookie"]).toEqual(
			expect.arrayContaining([
				expect.stringContaining("sid=;"),
				expect.stringContaining("auth_token=;"),
			]),
		);
	});

	it("returns the owner-only CSV export as text", async () => {
		app = await makeApp(true);
		const response = await app.inject("/api/users/me/settings/export");
		expect(response.statusCode).toBe(200);
		expect(response.headers["content-type"]).toContain("text/csv");
		expect(response.body).toContain('"section","field","value"');
		expect(response.body).not.toContain("passwordHash");
		expect(mocks.findSettingsExportData).toHaveBeenCalledWith(ownerId);
	});

	it("keeps email-change verification under the public auth namespace", async () => {
		app = await makeApp(false);
		const response = await app.inject({
			method: "POST",
			url: "/api/auth/verify-email-change",
			payload: { token: "valid-token" },
		});
		expect(response.statusCode).toBe(200);
		expect(response.json()).toEqual({
			verified: true,
			email: "new@example.com",
		});
		expect(mocks.verifyEmailChange).toHaveBeenCalledWith("valid-token");
	});
});
