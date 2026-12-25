import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	type CatalogSearchQuery,
	catalogSearchQuerySchema,
} from "../../src/contracts/catalog.js";
import {
	type CatalogSearchRow,
	toCatalogSearchItem,
} from "../../src/modules/catalog/catalog.mapper.js";
import { CatalogRepository } from "../../src/modules/catalog/catalog.repository.js";
import { catalogRoutes } from "../../src/modules/catalog/catalog.routes.js";
import { CatalogService } from "../../src/modules/catalog/catalog.service.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const universityRow: CatalogSearchRow = {
	type: "university",
	id: "00000000-0000-4000-8000-000000000001",
	slug: "ius",
	name: "International University of Sarajevo",
	university_slug: null,
	faculty_slug: null,
	university_name: null,
};

const programRow: CatalogSearchRow = {
	type: "program",
	id: "00000000-0000-4000-8000-000000000002",
	slug: "software-engineering",
	name: "Software Engineering",
	university_slug: "ius",
	faculty_slug: "engineering",
	university_name: "International University of Sarajevo",
};

describe("catalog search mapping and service", () => {
	it("maps university and program database rows to the public union", () => {
		expect(toCatalogSearchItem(universityRow)).toEqual({
			type: "university",
			id: universityRow.id,
			slug: universityRow.slug,
			name: universityRow.name,
		});
		expect(toCatalogSearchItem(programRow)).toEqual({
			type: "program",
			id: programRow.id,
			slug: programRow.slug,
			name: programRow.name,
			universitySlug: programRow.university_slug,
			facultySlug: programRow.faculty_slug,
			universityName: programRow.university_name,
		});
	});

	it("uses explicit locale before the cookie and normalizes the query", async () => {
		const repo = { searchCatalog: vi.fn().mockResolvedValue([programRow]) };
		const service = new CatalogService(repo as never);
		const query = catalogSearchQuerySchema.parse({
			q: "  soft   eng  ",
			locale: "en",
			limit: 10,
		});

		await expect(service.searchCatalog(query, "bs")).resolves.toEqual({
			query: "soft eng",
			locale: "en",
			items: [toCatalogSearchItem(programRow)],
		});
		expect(repo.searchCatalog).toHaveBeenCalledWith(
			{ ...query, q: "soft eng" },
			"en",
		);
	});

	it("uses a valid cookie locale and falls back to Bosnian", async () => {
		const repo = { searchCatalog: vi.fn().mockResolvedValue([]) };
		const service = new CatalogService(repo as never);
		const query = catalogSearchQuerySchema.parse({ q: "sar" });

		await service.searchCatalog(query, "en");
		expect(repo.searchCatalog).toHaveBeenLastCalledWith(query, "en");

		await service.searchCatalog(query, "de");
		expect(repo.searchCatalog).toHaveBeenLastCalledWith(query, "bs");
	});
});

describe("catalog search repository SQL", () => {
	it("uses one bilingual filtered query with one final limit", async () => {
		const queryRaw = vi.fn().mockResolvedValue([universityRow, programRow]);
		const repo = new CatalogRepository({ $queryRaw: queryRaw } as never);
		const query: CatalogSearchQuery = {
			q: "soft",
			locale: "en",
			limit: 10,
		};

		await expect(repo.searchCatalog(query, "en")).resolves.toEqual([
			universityRow,
			programRow,
		]);
		expect(queryRaw).toHaveBeenCalledOnce();
		const [template, ...values] = queryRaw.mock.calls[0] as [
			TemplateStringsArray,
			...unknown[],
		];
		const sql = Array.from(template).join("?");
		expect(sql).toContain("UNION ALL");
		expect(sql).toContain("norm_text(?)");
		expect(sql).toContain("locale IN ('bs', 'en')");
		expect(sql).toContain("name_search ILIKE '%' || normalized.value || '%'");
		expect(sql).toContain("u.slug ILIKE '%' || normalized.value || '%'");
		expect(sql).toContain(
			"norm_text(p.short_code) ILIKE '%' || normalized.value || '%'",
		);
		expect(sql).toContain("status = 'published'");
		expect(sql).toContain("deleted = false");
		expect(sql).toContain("LIMIT ?");
		expect(values).toEqual(["soft", "en", "en", "en", 10]);
	});
});

describe("catalog search route", () => {
	let app: Fastify.FastifyInstance | undefined;
	let routeSearch: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		routeSearch = vi
			.spyOn(CatalogRepository.prototype, "searchCatalog")
			.mockResolvedValue([programRow]);
	});

	afterEach(async () => {
		routeSearch?.mockRestore();
		await app?.close();
	});

	async function makeApp() {
		app = Fastify({ logger: false });
		app.setValidatorCompiler(validatorCompiler);
		app.setSerializerCompiler(serializerCompiler);
		app.decorate("prisma", {} as never);
		await app.register(cookie);
		await app.register(errorHandlerPlugin);
		await app.register(rateLimit, { max: 120, timeWindow: "1 minute" });
		await app.register(catalogRoutes, { prefix: "/api/catalog" });
		await app.ready();
		return app;
	}

	it("returns the requested locale and passes the cookie fallback", async () => {
		const instance = await makeApp();
		const response = await instance.inject({
			url: "/api/catalog/search?q=soft&limit=10",
			headers: { cookie: "kd_locale=en" },
		});

		expect(response.statusCode).toBe(200);
		expect(response.json()).toEqual({
			query: "soft",
			locale: "en",
			items: [
				{
					type: "program",
					id: programRow.id,
					slug: programRow.slug,
					name: programRow.name,
					universitySlug: programRow.university_slug,
					facultySlug: programRow.faculty_slug,
					universityName: programRow.university_name,
				},
			],
		});
		expect(routeSearch).toHaveBeenCalledWith({ q: "soft", limit: 10 }, "en");
	});

	it("enforces result limits and applies the route-level 429 limit concurrently", async () => {
		const instance = await makeApp();
		const invalid = await instance.inject("/api/catalog/search?q=ab");
		expect(invalid.statusCode).toBe(400);
		expect(routeSearch).not.toHaveBeenCalled();

		for (const limit of [10, 20]) {
			const response = await instance.inject(
				`/api/catalog/search?q=soft&limit=${limit}`,
			);
			expect(response.statusCode).toBe(200);
		}
		for (const limit of [9, 21]) {
			const response = await instance.inject(
				`/api/catalog/search?q=soft&limit=${limit}`,
			);
			expect(response.statusCode).toBe(400);
		}

		const responses = await Promise.all(
			Array.from({ length: 61 }, () =>
				instance.inject("/api/catalog/search?q=soft"),
			),
		);
		expect(responses.some((response) => response.statusCode === 429)).toBe(
			true,
		);
		expect(
			responses
				.filter((response) => response.statusCode === 200)
				.every((response) => response.json().items.length <= 10),
		).toBe(true);
	});
});
