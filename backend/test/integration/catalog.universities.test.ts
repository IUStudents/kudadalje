import cookie from "@fastify/cookie";
import { PrismaPg } from "@prisma/adapter-pg";
import Fastify, { type FastifyInstance } from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import { catalogRoutes } from "../../src/modules/catalog/catalog.routes.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const databaseUrl = process.env.DATABASE_URL_TEST;

function assertIsolatedTestDatabase(url: string): string {
	const parsed = new URL(url);
	const isLocalHost =
		parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
	const dbName = parsed.pathname.replace(/^\/+/, "");
	const isIsolatedName =
		dbName === "catalog_phase1" || dbName.toLowerCase().includes("test");
	if (!isLocalHost || !isIsolatedName) {
		throw new Error(
			"Catalog integration tests require an isolated localhost test database (name containing 'test' or 'catalog_phase1')",
		);
	}
	return url;
}

function createTestPrisma(connectionString: string) {
	return new PrismaClient({
		adapter: new PrismaPg({ connectionString }),
		log: [{ emit: "event", level: "query" }],
	});
}

describe.skipIf(!databaseUrl)("localized public catalog", () => {
	let queryCount = 0;
	let prisma: ReturnType<typeof createTestPrisma>;
	let app: FastifyInstance;
	let env: ReturnType<typeof loadEnv>;
	const runId = crypto.randomUUID().slice(0, 8);
	const slug = (i: number) => `test-${runId}-${i}`;
	const createdUniversitySlugs = [
		...Array.from({ length: 22 }, (_, i) => slug(i)),
		`hidden-${runId}`,
		`archived-${runId}`,
		`deleted-${runId}`,
	];

	beforeAll(async () => {
		const safeUrl = assertIsolatedTestDatabase(databaseUrl ?? "");
		prisma = createTestPrisma(safeUrl);
		prisma.$on("query", () => {
			queryCount++;
		});
		app = Fastify();
		env = loadEnv({
			NODE_ENV: "test",
			DATABASE_URL: safeUrl,
			REDIS_URL: "redis://127.0.0.1",
			PUBLIC_CATALOG_CACHE_ENABLED: "true",
		});
		app.decorate("env", env);
		app.decorate("prisma", prisma);
		app.setValidatorCompiler(validatorCompiler);
		app.setSerializerCompiler(serializerCompiler);
		await app.register(cookie);
		app.addHook("onRequest", (request, reply, done) => {
			if (request.headers["x-test-set-cookie"])
				reply.setCookie("test", "value");
			done();
		});
		await app.register(errorHandlerPlugin);
		await app.register(catalogRoutes, { prefix: "/api/catalog" });
		await app.ready();

		await prisma.locale.createMany({
			data: [
				{ code: "bs", name: "Bosanski", sortOrder: 1 },
				{ code: "en", name: "English", sortOrder: 2 },
			],
			skipDuplicates: true,
		});
		for (let i = 0; i < 22; i++) {
			await prisma.university.create({
				data: {
					code: `TEST${runId}${i}`,
					slug: slug(i),
					sector: "public",
					status: "published",
					address: "Test",
					latitude: 1,
					longitude: 1,
					logoUrl: `https://example.test/logo/${runId}/${i}`,
					backdropUrl: `https://example.test/backdrop/${runId}/${i}`,
					websiteUrl: `https://example.test/site/${runId}/${i}`,
					universityTranslations: {
						create:
							i === 21
								? []
								: [
										{
											localeRow: { connect: { code: "bs" } },
											name: `Bosanski ${runId} ${i}`,
											about: "Opis",
										},
										...(i === 0
											? [
													{
														localeRow: { connect: { code: "en" } },
														name: `English ${runId} zero`,
														about: null,
													},
												]
											: []),
									],
					},
					...(i < 2
						? {
								faculty: {
									create: {
										slug: "shared",
										status: "published",
										latitude: 1,
										longitude: 1,
										facultyTranslations: {
											create: [
												{
													localeRow: { connect: { code: "bs" } },
													name: `Fakultet ${i}`,
												},
											],
										},
										programs: {
											create: [
												{
													slug: "shared-program",
													level: "bachelor",
													teachingLanguage: "en",
													status: "published",
													programTranslations: {
														create: [
															{
																localeRow: { connect: { code: "bs" } },
																name: `Program ${i}`,
																content: "Fixture",
															},
														],
													},
												},
												{
													slug: "hidden",
													level: "bachelor",
													teachingLanguage: "bs",
													status: "draft",
												},
												{
													slug: "deleted",
													level: "bachelor",
													teachingLanguage: "bs",
													status: "published",
													deleted: true,
												},
											],
										},
									},
								},
							}
						: {}),
				},
			});
		}
		const parent = await prisma.university.findUniqueOrThrow({
			where: { slug: slug(1) },
		});
		await prisma.faculty.createMany({
			data: [
				...Array.from({ length: 5 }, (_, i) => ({
					universityId: parent.id,
					slug: `z-extra-${i}`,
					status: "published",
					latitude: 1,
					longitude: 1,
				})),
				{
					universityId: parent.id,
					slug: "draft",
					status: "draft",
					latitude: 1,
					longitude: 1,
				},
				{
					universityId: parent.id,
					slug: "deleted",
					status: "published",
					deleted: true,
					latitude: 1,
					longitude: 1,
				},
			],
		});
		const program = await prisma.program.findFirstOrThrow({
			where: {
				faculty: { university: { slug: slug(0) } },
				slug: "shared-program",
			},
		});
		await prisma.programOffering.createMany({
			data: [
				{
					programId: program.id,
					academicYearStart: 2026,
					studyMode: "full_time",
					fundingType: "budget",
				},
				{
					programId: program.id,
					academicYearStart: 2026,
					studyMode: "full_time",
					fundingType: "self_funded",
				},
			],
		});
		await prisma.university.create({
			data: {
				code: `HIDDEN${runId}`,
				slug: `hidden-${runId}`,
				sector: "public",
				status: "draft",
				address: "Test",
				latitude: 1,
				longitude: 1,
				logoUrl: `https://example.test/${runId}/hidden-logo`,
				backdropUrl: `https://example.test/${runId}/hidden-bg`,
				websiteUrl: `https://example.test/${runId}/hidden`,
			},
		});
		await prisma.university.createMany({
			data: [
				{
					code: `ARCH${runId}`,
					slug: `archived-${runId}`,
					sector: "public",
					status: "archived",
					address: "Test",
					latitude: 1,
					longitude: 1,
					logoUrl: `https://example.test/${runId}/archived-logo`,
					backdropUrl: `https://example.test/${runId}/archived-bg`,
					websiteUrl: `https://example.test/${runId}/archived`,
				},
				{
					code: `DELETED${runId}`,
					slug: `deleted-${runId}`,
					sector: "public",
					status: "published",
					deleted: true,
					address: "Test",
					latitude: 1,
					longitude: 1,
					logoUrl: `https://example.test/${runId}/deleted-logo`,
					backdropUrl: `https://example.test/${runId}/deleted-bg`,
					websiteUrl: `https://example.test/${runId}/deleted`,
				},
			],
		});
	});
	afterAll(async () => {
		if (prisma) {
			const universities = await prisma.university.findMany({
				where: { slug: { in: createdUniversitySlugs } },
				select: { id: true },
			});
			const universityIds = universities.map((u) => u.id);
			if (universityIds.length > 0) {
				await prisma.program.deleteMany({
					where: { faculty: { universityId: { in: universityIds } } },
				});
				await prisma.faculty.deleteMany({
					where: { universityId: { in: universityIds } },
				});
				await prisma.university.deleteMany({
					where: { id: { in: universityIds } },
				});
			}
			await prisma.$disconnect();
		}
		if (app) await app.close();
	});

	it("returns all public records in both locales with stable IDs and fallbacks", async () => {
		const bs = await app.inject({
			url: "/api/catalog/university-directory?locale=bs",
		});
		const en = await app.inject({
			url: "/api/catalog/university-directory?locale=en",
			headers: { cookie: "kd_locale=bs" },
		});
		expect(bs.statusCode).toBe(200);
		expect(en.statusCode).toBe(200);
		const expected = await prisma.university.findMany({
			where: { status: "published", deleted: false },
			select: { id: true },
		});
		expect(
			bs
				.json()
				.items.map((item: { id: string }) => item.id)
				.sort(),
		).toEqual(expected.map((item) => item.id).sort());
		expect(
			bs
				.json()
				.items.filter((x: { slug: string }) =>
					x.slug.startsWith(`test-${runId}-`),
				),
		).toHaveLength(22);
		expect(
			en
				.json()
				.items.map((x: { id: string }) => x.id)
				.sort(),
		).toEqual(
			bs
				.json()
				.items.map((x: { id: string }) => x.id)
				.sort(),
		);
		expect(
			en.json().items.find((x: { slug: string }) => x.slug === slug(0)).name,
		).toBe(`English ${runId} zero`);
		expect(
			en.json().items.find((x: { slug: string }) => x.slug === slug(1)).name,
		).toBe(`Bosanski ${runId} 1`);
		expect(
			en.json().items.find((x: { slug: string }) => x.slug === slug(21)).name,
		).toBe(`TEST${runId}21`);
		expect(en.headers["cache-control"]).toBe(
			"public, max-age=60, s-maxage=2592000",
		);
		const headRes = await app.inject({
			method: "HEAD",
			url: "/api/catalog/university-directory?locale=en",
		});
		expect(headRes.statusCode).toBe(200);
		expect(headRes.headers["cache-control"]).toBe(
			"public, max-age=60, s-maxage=2592000",
		);
		expect(en.headers["set-cookie"]).toBeUndefined();
		const opposingCookie = await app.inject({
			url: "/api/catalog/university-directory?locale=en",
			headers: { cookie: "kd_locale=en" },
		});
		expect(opposingCookie.json()).toEqual(en.json());
		expect(Object.keys(en.json().items[0]).sort()).toEqual(
			[
				"id",
				"code",
				"slug",
				"name",
				"sector",
				"status",
				"address",
				"websiteUrl",
				"logoUrl",
				"backdropUrl",
			].sort(),
		);
		const cookieResponse = await app.inject({
			url: "/api/catalog/university-directory?locale=en",
			headers: { "x-test-set-cookie": "1" },
		});
		expect(cookieResponse.headers["set-cookie"]).toBeDefined();
		expect(cookieResponse.headers["cache-control"]).toBe("private, no-store");
	});
	it("scopes repeated child slugs and filters unpublished descendants", async () => {
		queryCount = 0;
		const first = await app.inject({
			url: `/api/catalog/universities/${slug(0)}?locale=en`,
		});
		const oneFacultyQueries = queryCount;
		queryCount = 0;
		const second = await app.inject({
			url: `/api/catalog/universities/${slug(1)}?locale=en`,
		});
		const sixFacultyQueries = queryCount;
		expect(sixFacultyQueries).toBe(oneFacultyQueries);
		expect(sixFacultyQueries).toBeLessThanOrEqual(6);
		expect(first.statusCode).toBe(200);
		expect(second.statusCode).toBe(200);
		expect(first.json().about).toBe("Opis");
		expect(first.json().faculties[0].programs).toHaveLength(1);
		expect(Object.keys(first.json().faculties[0].programs[0]).sort()).toEqual(
			[
				"id",
				"slug",
				"name",
				"level",
				"ects",
				"teachingLanguage",
				"status",
			].sort(),
		);
		expect(second.json().faculties).toHaveLength(6);
		expect(second.json().faculties[1].programs).toEqual([]);
		expect(second.json().faculties[1].name).toBe("z-extra-0");
		const bosnian = await app.inject({
			url: `/api/catalog/universities/${slug(0)}?locale=bs`,
		});
		expect(bosnian.json().faculties[0].programs[0].id).toBe(
			first.json().faculties[0].programs[0].id,
		);
		expect(first.json().faculties[0].programs[0]).toMatchObject({
			name: "Program 0",
			teachingLanguage: "en",
		});
		expect(second.json().faculties[0].programs[0].name).toBe("Program 1");
		expect(first.json().faculties[0].id).not.toBe(
			second.json().faculties[0].id,
		);
	});
	it("serves empty universities, disables caching when gated off, and preserves existing endpoints", async () => {
		env.PUBLIC_CATALOG_CACHE_ENABLED = "false";
		try {
			const empty = await app.inject({
				url: `/api/catalog/universities/${slug(2)}?locale=en`,
			});
			expect(empty.statusCode).toBe(200);
			expect(empty.json().faculties).toEqual([]);
			expect(empty.headers["cache-control"]).toBe("private, no-store");
		} finally {
			env.PUBLIC_CATALOG_CACHE_ENABLED = "true";
		}
		const paginated = await app.inject({
			url: "/api/catalog/universities?page=1&pageSize=5",
		});
		expect(paginated.statusCode).toBe(200);
		expect(paginated.json()).toMatchObject({ page: 1, pageSize: 5 });
		expect(paginated.json().items).toHaveLength(5);
		const autocomplete = await app.inject({
			url: `/api/catalog/search?q=${runId}&locale=en`,
		});
		expect(autocomplete.statusCode).toBe(200);
		expect(autocomplete.json().locale).toBe("en");
	});
	it("rejects bad queries, hides unavailable records, and leaves legacy requests private", async () => {
		for (const url of [
			"/api/catalog/university-directory?locale=fr",
			"/api/catalog/university-directory?locale=en&locale=bs",
			"/api/catalog/university-directory?locale=en&extra=1",
		]) {
			const response = await app.inject({ url });
			expect(response.statusCode).toBe(400);
			expect(response.headers["cache-control"]).toBe("private, no-store");
		}
		for (const unavailable of [
			`archived-${runId}`,
			`deleted-${runId}`,
			`unknown-${runId}`,
		]) {
			const response = await app.inject({
				url: `/api/catalog/universities/${unavailable}?locale=en`,
			});
			expect(response.statusCode).toBe(404);
		}
		const missing = await app.inject({
			url: `/api/catalog/universities/hidden-${runId}?locale=en`,
		});
		expect(missing.statusCode).toBe(404);
		expect(missing.headers["cache-control"]).toBe("private, no-store");
		const legacy = await app.inject({
			url: `/api/catalog/universities/${slug(0)}`,
			headers: { cookie: "kd_locale=en" },
		});
		expect(legacy.statusCode).toBe(200);
		expect(legacy.json().locale).toBe("en");
		expect(legacy.headers["cache-control"]).toBe("private, no-store");
	});
});
