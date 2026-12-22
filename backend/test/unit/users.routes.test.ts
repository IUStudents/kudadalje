import Fastify from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usersRoutes } from "../../src/modules/users/users.routes.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const ownerId = "00000000-0000-4000-8000-000000000001";
const otherId = "00000000-0000-4000-8000-000000000002";
const user = {
	id: ownerId,
	username: "owner",
	email: "owner@example.com",
	firstName: "Owner",
	lastName: "User",
	role: "student",
	locale: "bs",
	avatarUrl: null,
	bio: null,
	universityId: null,
	facultyId: null,
	programId: null,
	graduationYear: null,
	emailVerified: true,
	createdAt: new Date("2026-01-01T00:00:00.000Z"),
	passwordHash: "must-not-be-returned",
	status: "active",
};
const quiz = (id: string, userId: string, createdAt: string) => ({
	id,
	userId,
	createdAt: new Date(createdAt),
	hollandCode: "RIA",
	quizVersion: 1,
});

const mocks = vi.hoisted(() => ({
	findUnique: vi.fn(),
	findMany: vi.fn(),
	update: vi.fn(),
}));
let app: Fastify.FastifyInstance | undefined;

async function makeApp(authenticated = false) {
	const instance = Fastify({ logger: false });
	instance.setValidatorCompiler(validatorCompiler);
	instance.setSerializerCompiler(serializerCompiler);
	instance.decorate("prisma", {
		user: { findUnique: mocks.findUnique, update: mocks.update },
		quizResult: { findMany: mocks.findMany },
		question: { findMany: vi.fn(), count: vi.fn() },
		reply: { findMany: vi.fn(), count: vi.fn() },
		universityBookmark: { findMany: vi.fn(), count: vi.fn() },
		facultyBookmark: { findMany: vi.fn(), count: vi.fn() },
		programBookmark: { findMany: vi.fn(), count: vi.fn() },
		$transaction: vi.fn(),
	} as never);
	instance.decorateRequest("session", null);
	instance.decorateRequest("principal", null);
	instance.decorateRequest("userRole", null);
	instance.decorate("requireAuth", async (request: Fastify.FastifyRequest) => {
		if (authenticated) {
			request.session = { userId: ownerId } as never;
			request.principal = {
				userId: ownerId,
				role: "student",
				status: "active",
				emailVerified: true,
				isDeactivated: false,
			} as never;
			request.userRole = "student";
		}
		if (!request.session) {
			const { UnauthorizedError } = await import("../../src/lib/errors.js");
			throw new UnauthorizedError();
		}
	});
	await instance.register(errorHandlerPlugin);
	await instance.register(usersRoutes, { prefix: "/api/users" });
	await instance.ready();
	return instance;
}

async function setup(authenticated = false) {
	mocks.findUnique.mockReset().mockResolvedValue(user);
	mocks.findMany
		.mockReset()
		.mockImplementation(async ({ where }: { where: { userId: string } }) =>
			[
				quiz("newest", ownerId, "2026-02-02T00:00:00.000Z"),
				quiz("older", ownerId, "2026-01-02T00:00:00.000Z"),
				quiz("other-user", otherId, "2026-03-02T00:00:00.000Z"),
			].filter((result) => result.userId === where.userId),
		);
	mocks.update
		.mockReset()
		.mockImplementation(async ({ data }: { data: object }) => ({
			...user,
			...data,
		}));
	app = await makeApp(authenticated);
}

afterEach(async () => {
	await app?.close();
	app = undefined;
});

describe("canonical user routes", () => {
	it("registers only GET and PATCH /api/users/me", async () => {
		await setup();
		expect(app?.hasRoute({ method: "GET", url: "/api/users/me" })).toBe(true);
		expect(app?.hasRoute({ method: "PATCH", url: "/api/users/me" })).toBe(true);
		expect(app?.hasRoute({ method: "GET", url: "/api/users/me/posts" })).toBe(
			true,
		);
		expect(app?.hasRoute({ method: "GET", url: "/api/users/me/replies" })).toBe(
			true,
		);
		expect(
			app?.hasRoute({ method: "GET", url: "/api/users/me/bookmarks" }),
		).toBe(true);
		expect(app?.hasRoute({ method: "GET", url: "/api/users/users/me" })).toBe(
			false,
		);
		expect(app?.hasRoute({ method: "PATCH", url: "/api/users/users/me" })).toBe(
			false,
		);
	});

	it.each(["GET", "PATCH"] as const)("requires auth for %s", async (method) => {
		await setup();
		const response = await app?.inject({
			method,
			url: "/api/users/me",
			payload: {},
		});
		expect(response?.statusCode).toBe(401);
		expect(response?.headers["content-type"]).toContain(
			"application/problem+json",
		);
		expect(response?.json().status).toBe(401);
	});

	it.each([
		"/api/users/me/posts",
		"/api/users/me/replies",
		"/api/users/me/bookmarks",
	])("requires auth for %s", async (url) => {
		await setup();
		const response = await app?.inject(url);
		expect(response?.statusCode).toBe(401);
	});

	it.each([
		"/api/users/me/posts?page=0",
		"/api/users/me/posts?pageSize=101",
		"/api/users/me/replies?page=1.5",
		"/api/users/me/bookmarks?locale=fr",
	])("rejects invalid dashboard query %s", async (url) => {
		await setup(true);
		const response = await app?.inject(url);
		expect(response?.statusCode).toBe(400);
		expect(response?.headers["content-type"]).toContain(
			"application/problem+json",
		);
	});

	it("returns the owner profile and newest owner quiz results", async () => {
		await setup(true);
		const response = await app?.inject("/api/users/me");
		expect(response?.statusCode).toBe(200);
		expect(response?.json()).toEqual({
			profile: {
				id: ownerId,
				username: "owner",
				email: "owner@example.com",
				firstName: "Owner",
				lastName: "User",
				role: "student",
				locale: "bs",
				avatarUrl: null,
				bio: null,
				universityId: null,
				facultyId: null,
				programId: null,
				graduationYear: null,
				emailVerified: true,
				createdAt: "2026-01-01T00:00:00.000Z",
			},
			savedQuiz: {
				quizResults: [
					{
						id: "newest",
						createdAt: "2026-02-02T00:00:00.000Z",
						hollandCode: "RIA",
						quizVersion: 1,
					},
					{
						id: "older",
						createdAt: "2026-01-02T00:00:00.000Z",
						hollandCode: "RIA",
						quizVersion: 1,
					},
				],
			},
		});
		expect(mocks.findUnique).toHaveBeenCalledWith({ where: { id: ownerId } });
		expect(mocks.findMany).toHaveBeenCalledWith({
			where: { userId: ownerId },
			orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		});
	});

	it("updates only allowed profile fields for the session owner", async () => {
		await setup(true);
		const response = await app?.inject({
			method: "PATCH",
			url: "/api/users/me",
			payload: { bio: "Updated bio", graduationYear: 2027 },
		});
		expect(response?.statusCode).toBe(200);
		expect(mocks.update).toHaveBeenCalledWith({
			where: { id: ownerId },
			data: { bio: "Updated bio", graduationYear: 2027 },
		});
		expect(response?.json()).toMatchObject({
			id: ownerId,
			bio: "Updated bio",
			graduationYear: 2027,
		});
		expect(response?.json()).not.toHaveProperty("passwordHash");
	});

	it("maps invalid profile references to a stable client error", async () => {
		await setup(true);
		mocks.update.mockRejectedValue(
			new (
				await import("../../src/generated/prisma/client.js")
			).Prisma.PrismaClientKnownRequestError("foreign key", {
				code: "P2003",
				clientVersion: "7.10.1",
			}),
		);
		const response = await app?.inject({
			method: "PATCH",
			url: "/api/users/me",
			payload: { universityId: otherId },
		});
		expect(response?.statusCode).toBe(400);
		expect(response?.json()).toMatchObject({
			status: 400,
			code: "invalid_profile_reference",
		});
	});

	it("returns 401 when the session user has been deleted", async () => {
		await setup(true);
		mocks.findUnique.mockResolvedValue(null);
		const response = await app?.inject("/api/users/me");
		expect(response?.statusCode).toBe(401);
		expect(response?.headers["content-type"]).toContain(
			"application/problem+json",
		);
	});
});
