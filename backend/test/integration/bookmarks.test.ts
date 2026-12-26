import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import Fastify, { type FastifyRequest } from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import { UnauthorizedError } from "../../src/lib/errors.js";
import { usersRoutes } from "../../src/modules/users/users.routes.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const databaseUrl = process.env.DATABASE_URL_TEST;
const parsed = databaseUrl ? new URL(databaseUrl) : undefined;
if (
	!parsed ||
	parsed.hostname !== "127.0.0.1" ||
	parsed.pathname !== "/bookmarks_phase2"
) {
	throw new Error(
		"Bookmark integration tests require the isolated localhost bookmarks_phase2 database",
	);
}

const prisma = new PrismaClient({
	adapter: new PrismaPg({ connectionString: databaseUrl }),
	log: [{ emit: "event", level: "query" }],
});
let queryCount = 0;
prisma.$on("query", () => {
	queryCount++;
});

const runId = randomUUID().slice(0, 8);
const ownerA = randomUUID();
const ownerB = randomUUID();
const slug = (value: string) => `bookmark-${runId}-${value}`;
const universityIds: string[] = [];
const facultyIds: string[] = [];
const programIds: string[] = [];
const app = Fastify({ logger: false });
const env = loadEnv({
	NODE_ENV: "test",
	DATABASE_URL: databaseUrl,
	REDIS_URL: "redis://127.0.0.1",
});

app.decorate("env", env);
app.decorate("prisma", prisma);
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);
app.decorateRequest("session", null);
app.decorateRequest("principal", null);
app.decorateRequest("userRole", null);
app.decorate("requireAuth", async (request: FastifyRequest) => {
	if (!request.session) throw new UnauthorizedError();
});
app.addHook("onRequest", async (request) => {
	const testUserId = request.headers["x-test-user-id"];
	if (typeof testUserId !== "string") return;
	request.session = { userId: testUserId } as never;
	request.principal = {
		userId: testUserId,
		role: "user",
		status: "active",
		emailVerified: true,
		isDeactivated: false,
	} as never;
});
await app.register(errorHandlerPlugin);
await app.register(usersRoutes, { prefix: "/api/users" });

const authHeaders = (userId: string) => ({ "x-test-user-id": userId });

async function createUniversity(
	value: string,
	status = "published",
	deleted = false,
) {
	const university = await prisma.university.create({
		data: {
			code: value.toUpperCase(),
			slug: value,
			sector: "public",
			status,
			deleted,
			address: "Test address",
			latitude: 43,
			longitude: 18,
			logoUrl: `https://bookmarks.test/${runId}/${value}/logo`,
			backdropUrl: `https://bookmarks.test/${runId}/${value}/backdrop`,
			websiteUrl: `https://bookmarks.test/${runId}/${value}/website`,
		},
	});
	universityIds.push(university.id);
	await prisma.universityTranslation.createMany({
		data: [
			{
				universityId: university.id,
				locale: "bs",
				name: `Bosanski ${value}`,
				about: "Fixture",
			},
			{
				universityId: university.id,
				locale: "en",
				name: `English ${value}`,
				about: "Fixture",
			},
		],
	});
	return university;
}

async function createFaculty(
	universityId: string,
	value: string,
	status = "published",
	deleted = false,
) {
	const faculty = await prisma.faculty.create({
		data: {
			universityId,
			slug: value,
			status,
			deleted,
			latitude: 43,
			longitude: 18,
		},
	});
	facultyIds.push(faculty.id);
	await prisma.facultyTranslation.createMany({
		data: [
			{ facultyId: faculty.id, locale: "bs", name: `Bosanski ${value}` },
			{ facultyId: faculty.id, locale: "en", name: `English ${value}` },
		],
	});
	return faculty;
}

async function createProgram(
	facultyId: string,
	value: string,
	status = "published",
	deleted = false,
) {
	const program = await prisma.program.create({
		data: {
			facultyId,
			slug: value,
			level: "bachelor",
			teachingLanguage: "bs",
			status,
			deleted,
		},
	});
	programIds.push(program.id);
	await prisma.programTranslation.createMany({
		data: [
			{
				programId: program.id,
				locale: "bs",
				name: `Bosanski ${value}`,
				content: "Fixture",
			},
			{
				programId: program.id,
				locale: "en",
				name: `English ${value}`,
				content: "Fixture",
			},
		],
	});
	return program;
}

let universityAId = "";
let universityBId = "";
let hiddenUniversityId = "";
let deletedUniversityId = "";
let facultyAOneId = "";
let programAOneId = "";
let programATwoId = "";
let programAConcurrentId = "";
let hiddenProgramId = "";
let deletedProgramId = "";
let programBId = "";

beforeAll(async () => {
	await prisma.locale.createMany({
		data: [
			{ code: "bs", name: "Bosanski", sortOrder: 1 },
			{ code: "en", name: "English", sortOrder: 2 },
		],
		skipDuplicates: true,
	});
	await prisma.user.createMany({
		data: [
			{
				id: ownerA,
				username: `owner_${runId}_a`,
				email: `owner-${runId}-a@bookmarks.test`,
				firstName: "Owner",
				lastName: "A",
				displayName: "Owner A",
				role: "user",
				status: "active",
			},
			{
				id: ownerB,
				username: `owner_${runId}_b`,
				email: `owner-${runId}-b@bookmarks.test`,
				firstName: "Owner",
				lastName: "B",
				displayName: "Owner B",
				role: "user",
				status: "active",
			},
		],
	});

	const universityA = await createUniversity(slug("a"));
	const universityB = await createUniversity(slug("b"));
	const hiddenUniversity = await createUniversity(slug("hidden"), "draft");
	const deletedUniversity = await createUniversity(
		slug("deleted"),
		"published",
		true,
	);
	universityAId = universityA.id;
	universityBId = universityB.id;
	hiddenUniversityId = hiddenUniversity.id;
	deletedUniversityId = deletedUniversity.id;

	const facultyAOne = await createFaculty(universityA.id, slug("faculty-one"));
	const facultyATwo = await createFaculty(universityA.id, slug("faculty-two"));
	const hiddenFaculty = await createFaculty(
		universityA.id,
		slug("faculty-hidden"),
		"draft",
	);
	const facultyB = await createFaculty(universityB.id, slug("faculty-b"));
	facultyAOneId = facultyAOne.id;

	const programAOne = await createProgram(facultyAOne.id, "shared-program");
	const programATwo = await createProgram(facultyATwo.id, "shared-program");
	const programAConcurrent = await createProgram(
		facultyAOne.id,
		"concurrent-program",
	);
	const hiddenProgram = await createProgram(hiddenFaculty.id, "hidden-program");
	const deletedProgram = await createProgram(
		facultyAOne.id,
		"deleted-program",
		"published",
		true,
	);
	const programB = await createProgram(facultyB.id, "shared-program");
	programAOneId = programAOne.id;
	programATwoId = programATwo.id;
	programAConcurrentId = programAConcurrent.id;
	hiddenProgramId = hiddenProgram.id;
	deletedProgramId = deletedProgram.id;
	programBId = programB.id;

	await prisma.facultyBookmark.create({
		data: { userId: ownerA, facultyId: facultyAOneId },
	});
	await prisma.programBookmark.create({
		data: { userId: ownerB, programId: programATwoId },
	});

	for (let i = 0; i < 21; i++) {
		const extra = await createUniversity(slug(`extra-${i}`));
		await prisma.universityBookmark.create({
			data: { userId: ownerA, universityId: extra.id },
		});
	}
});

afterAll(async () => {
	await prisma.user.deleteMany({ where: { id: { in: [ownerA, ownerB] } } });
	if (programIds.length)
		await prisma.program.deleteMany({ where: { id: { in: programIds } } });
	if (facultyIds.length)
		await prisma.faculty.deleteMany({ where: { id: { in: facultyIds } } });
	if (universityIds.length)
		await prisma.university.deleteMany({
			where: { id: { in: universityIds } },
		});
	await app.close();
	await prisma.$disconnect();
});

describe("authenticated bookmark owner API", () => {
	it("requires auth and rejects invalid or owner-injected inputs", async () => {
		for (const request of [
			app.inject({
				url: `/api/users/me/bookmarks/keys?universitySlug=${slug("a")}`,
			}),
			app.inject({
				method: "POST",
				url: "/api/users/me/bookmarks",
				payload: { type: "university", id: universityAId },
			}),
			app.inject({
				method: "DELETE",
				url: `/api/users/me/bookmarks?type=program&id=${programAOneId}`,
			}),
		]) {
			expect((await request).statusCode).toBe(401);
		}

		const badSlug = await app.inject({
			url: "/api/users/me/bookmarks/keys?universitySlug=bad/slug",
			headers: authHeaders(ownerA),
		});
		const badTarget = await app.inject({
			method: "POST",
			url: "/api/users/me/bookmarks",
			headers: authHeaders(ownerA),
			payload: { type: "faculty", id: facultyAOneId },
		});
		const injectedOwner = await app.inject({
			method: "POST",
			url: "/api/users/me/bookmarks",
			headers: authHeaders(ownerA),
			payload: { type: "program", id: programAOneId, userId: ownerB },
		});
		const deleteBody = await app.inject({
			method: "DELETE",
			url: `/api/users/me/bookmarks?type=program&id=${programAOneId}`,
			headers: authHeaders(ownerA),
			payload: { ignored: true },
		});
		expect(badSlug.statusCode).toBe(400);
		expect(badTarget.statusCode).toBe(400);
		expect(injectedOwner.statusCode).toBe(400);
		expect(deleteBody.statusCode).toBe(400);
		expect(
			await prisma.universityBookmark.count({ where: { userId: ownerA } }),
		).toBe(21);
		expect(
			await prisma.programBookmark.count({
				where: { userId: ownerA, programId: programAOneId },
			}),
		).toBe(0);
	});

	it("returns eligible identities with owner-specific state and stable query count", async () => {
		queryCount = 0;
		const small = await app.inject({
			url: `/api/users/me/bookmarks/keys?universitySlug=${slug("b")}`,
			headers: authHeaders(ownerA),
		});
		const smallQueries = queryCount;
		queryCount = 0;
		const large = await app.inject({
			url: `/api/users/me/bookmarks/keys?universitySlug=${slug("a")}`,
			headers: authHeaders(ownerB),
		});
		const largeQueries = queryCount;

		expect(small.statusCode).toBe(200);
		expect(large.statusCode).toBe(200);
		expect(small.headers["cache-control"]).toBe("private, no-store");
		expect(smallQueries).toBe(largeQueries);
		expect(small.json()).toMatchObject({
			universitySlug: slug("b"),
			university: { id: universityBId, saved: false },
		});
		expect(small.json().programs).toHaveLength(1);
		expect(large.json().programs).toHaveLength(3);
		expect(large.json().programs).toEqual(
			expect.arrayContaining([
				{
					facultySlug: expect.any(String),
					programSlug: "shared-program",
					id: programATwoId,
					saved: true,
				},
				{
					facultySlug: expect.any(String),
					programSlug: "shared-program",
					id: programAOneId,
					saved: false,
				},
				{
					facultySlug: expect.any(String),
					programSlug: "concurrent-program",
					id: programAConcurrentId,
					saved: false,
				},
			]),
		);
	});

	it("saves idempotently, isolates owners and exposes real dashboard rows", async () => {
		const saveUniversity = await app.inject({
			method: "POST",
			url: "/api/users/me/bookmarks",
			headers: authHeaders(ownerA),
			payload: { type: "university", id: universityAId },
		});
		const saveProgram = await app.inject({
			method: "POST",
			url: "/api/users/me/bookmarks",
			headers: authHeaders(ownerA),
			payload: { type: "program", id: programAOneId },
		});
		expect(saveUniversity.json()).toEqual({
			type: "university",
			id: universityAId,
			saved: true,
		});
		expect(saveProgram.json()).toEqual({
			type: "program",
			id: programAOneId,
			saved: true,
		});

		const first = await prisma.programBookmark.findFirst({
			where: { userId: ownerA, programId: programAOneId },
		});
		await app.inject({
			method: "POST",
			url: "/api/users/me/bookmarks",
			headers: authHeaders(ownerA),
			payload: { type: "program", id: programAOneId },
		});
		const repeated = await prisma.programBookmark.findFirst({
			where: { userId: ownerA, programId: programAOneId },
		});
		expect(repeated?.createdAt).toEqual(first?.createdAt);

		const concurrent = await Promise.all(
			Array.from({ length: 8 }, () =>
				app.inject({
					method: "POST",
					url: "/api/users/me/bookmarks",
					headers: authHeaders(ownerA),
					payload: { type: "program", id: programATwoId },
				}),
			),
		);
		expect(concurrent.every((response) => response.statusCode === 200)).toBe(
			true,
		);
		expect(
			await prisma.programBookmark.count({
				where: { userId: ownerA, programId: programATwoId },
			}),
		).toBe(1);
		expect(
			await prisma.programBookmark.count({
				where: { userId: ownerB, programId: programATwoId },
			}),
		).toBe(1);

		const afterSaveA = await app.inject({
			url: `/api/users/me/bookmarks/keys?universitySlug=${slug("a")}`,
			headers: authHeaders(ownerA),
		});
		const afterSaveB = await app.inject({
			url: `/api/users/me/bookmarks/keys?universitySlug=${slug("a")}`,
			headers: authHeaders(ownerB),
		});
		const statusFor = (
			body: { programs: Array<{ id: string; saved: boolean }> },
			id: string,
		) => body.programs.find((program) => program.id === id)?.saved;
		expect(afterSaveA.json().university.saved).toBe(true);
		expect(afterSaveB.json().university.saved).toBe(false);
		expect(statusFor(afterSaveA.json(), programAOneId)).toBe(true);
		expect(statusFor(afterSaveB.json(), programAOneId)).toBe(false);
		expect(statusFor(afterSaveA.json(), programATwoId)).toBe(true);
		expect(statusFor(afterSaveB.json(), programATwoId)).toBe(true);

		const dashboardBs = await app.inject({
			url: "/api/users/me/bookmarks?page=1&pageSize=20&locale=bs",
			headers: authHeaders(ownerA),
		});
		const dashboardEn = await app.inject({
			url: "/api/users/me/bookmarks?page=1&pageSize=20&locale=en",
			headers: authHeaders(ownerA),
		});
		const dashboardPage2 = await app.inject({
			url: "/api/users/me/bookmarks?page=2&pageSize=20&locale=en",
			headers: authHeaders(ownerA),
		});
		expect(dashboardBs.statusCode).toBe(200);
		expect(dashboardEn.statusCode).toBe(200);
		expect(dashboardPage2.statusCode).toBe(200);
		expect(dashboardBs.json().total).toBe(25);
		expect(dashboardBs.json().items).toHaveLength(20);
		expect(dashboardEn.json().items).toHaveLength(20);
		expect(dashboardPage2.json().items).toHaveLength(5);
		expect(
			dashboardBs
				.json()
				.items.some(
					(item: { id: string; name: string }) =>
						item.id === universityAId && item.name === `Bosanski ${slug("a")}`,
				),
		).toBe(true);
		expect(
			dashboardEn
				.json()
				.items.some(
					(item: { id: string; name: string }) =>
						item.id === universityAId && item.name === `English ${slug("a")}`,
				),
		).toBe(true);
	});

	it("rejects unavailable saves and removes only the owner's row", async () => {
		for (const target of [
			{ type: "university", id: hiddenUniversityId },
			{ type: "university", id: deletedUniversityId },
			{ type: "university", id: programAOneId },
			{ type: "program", id: hiddenProgramId },
			{ type: "program", id: deletedProgramId },
		] as const) {
			const response = await app.inject({
				method: "POST",
				url: "/api/users/me/bookmarks",
				headers: authHeaders(ownerA),
				payload: target,
			});
			expect(response.statusCode).toBe(404);
		}

		await prisma.program.update({
			where: { id: programAOneId },
			data: { status: "draft" },
		});
		for (let i = 0; i < 2; i++) {
			const response = await app.inject({
				method: "DELETE",
				url: `/api/users/me/bookmarks?type=program&id=${programAOneId}`,
				headers: authHeaders(ownerA),
			});
			expect(response.statusCode).toBe(200);
			expect(response.json()).toEqual({
				type: "program",
				id: programAOneId,
				saved: false,
			});
		}
		expect(
			await prisma.programBookmark.count({
				where: { userId: ownerA, programId: programAOneId },
			}),
		).toBe(0);
		expect(
			await prisma.programBookmark.count({
				where: { userId: ownerB, programId: programATwoId },
			}),
		).toBe(1);
		expect(
			await prisma.facultyBookmark.count({
				where: { userId: ownerA, facultyId: facultyAOneId },
			}),
		).toBe(1);

		await prisma.university.update({
			where: { id: universityAId },
			data: { status: "draft" },
		});
		const removeUniversity = await app.inject({
			method: "DELETE",
			url: `/api/users/me/bookmarks?type=university&id=${universityAId}`,
			headers: authHeaders(ownerA),
		});
		const removeUniversityAgain = await app.inject({
			method: "DELETE",
			url: `/api/users/me/bookmarks?type=university&id=${universityAId}`,
			headers: authHeaders(ownerA),
		});
		expect(removeUniversity.statusCode).toBe(200);
		expect(removeUniversityAgain.statusCode).toBe(200);
		expect(
			await prisma.universityBookmark.count({
				where: { userId: ownerA, universityId: universityAId },
			}),
		).toBe(0);
		expect(
			await prisma.programBookmark.count({
				where: { userId: ownerA, programId: programATwoId },
			}),
		).toBe(1);
		expect(
			await prisma.university.findUnique({ where: { id: universityAId } }),
		).toMatchObject({ id: universityAId, status: "draft" });
		expect(
			(
				await app.inject({
					url: `/api/users/me/bookmarks/keys?universitySlug=${slug("a")}`,
					headers: authHeaders(ownerA),
				})
			).statusCode,
		).toBe(404);
	});
});
