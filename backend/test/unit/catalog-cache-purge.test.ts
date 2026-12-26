import { describe, expect, it } from "vitest";
import { catalogCachePurgeBodySchema } from "../../src/contracts/catalog.js";
import {
	type CachePurgeProvider,
	CLOUDFLARE_MAX_FILES_PER_PURGE,
	CloudflareCachePurgeProvider,
} from "../../src/lib/cloudflare-purge.js";
import type { CatalogRepository } from "../../src/modules/catalog/catalog.repository.js";
import { CatalogService } from "../../src/modules/catalog/catalog.service.js";

const ORIGIN = "https://staging.kudadalje.info";
const ZONE_ID = "0123456789abcdef0123456789abcdef";
const TOKEN = "test-cf-purge-token-0123456789";

function createStubRepo(questionIds: string[] = []): CatalogRepository {
	return {
		listQuestionIdsByUniversitySlug: async () => questionIds,
	} as unknown as CatalogRepository;
}

describe("catalog admin cache purge", () => {
	it("validates discriminated purge payloads with strict schemas", () => {
		expect(
			catalogCachePurgeBodySchema.safeParse({ action: "directory_only" })
				.success,
		).toBe(true);
		expect(
			catalogCachePurgeBodySchema.safeParse({
				action: "university_renamed",
				oldSlug: "unsa",
				newSlug: "unsa",
			}).success,
		).toBe(false);
		expect(
			catalogCachePurgeBodySchema.safeParse({
				action: "university_updated",
				slug: "../bad",
			}).success,
		).toBe(false);
	});

	it("skips provider calls when caching is disabled", async () => {
		const calls: string[][] = [];
		const provider: CachePurgeProvider = {
			purgeUrl: async () => ({ ok: true, httpStatus: 200 }),
			purgeCanonicalUrls: async (urls) => {
				calls.push([...urls]);
				return { ok: true, httpStatus: 200 };
			},
		};
		const svc = new CatalogService(createStubRepo());
		const res = await svc.purgeCatalogCache(
			{ action: "university_updated", slug: "unsa" },
			{ enabled: false, publicApiOrigin: ORIGIN, provider },
		);
		expect(calls).toHaveLength(0);
		expect(res.enabled).toBe(false);
		expect(res.skippedCount).toBe(4);
		expect(res.purgedCount).toBe(0);
	});

	it("purges exact directory, detail, forum feed, and reply URLs in 30-file batches on withdrawal", async () => {
		const dbIds = Array.from(
			{ length: 28 },
			(_, i) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
		);
		const extraId = "00000000-0000-4000-8000-000000000099";
		const batches: string[][] = [];
		const fetchMock: typeof fetch = async (input, init) => {
			expect(String(input)).toBe(
				`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/purge_cache`,
			);
			const body = JSON.parse(String(init?.body)) as { files: string[] };
			batches.push(body.files);
			return new Response(JSON.stringify({ success: true }), { status: 200 });
		};
		const provider = new CloudflareCachePurgeProvider({
			publicApiOrigin: ORIGIN,
			zoneId: ZONE_ID,
			apiToken: TOKEN,
			fetchFn: fetchMock,
		});
		const svc = new CatalogService(createStubRepo(dbIds));
		const duplicateId = dbIds[0] ?? extraId;
		const res = await svc.purgeCatalogCache(
			{
				action: "university_withdrawn",
				slug: "unsa",
				questionIds: [duplicateId, extraId],
			},
			{ enabled: true, publicApiOrigin: ORIGIN, provider },
		);

		// 2 directory + 2 detail + 1 forum feed + 29 unique reply lists = 34 URLs
		expect(res.purgedCount).toBe(34);
		expect(res.failedCount).toBe(0);
		expect(batches).toHaveLength(2);
		expect(batches[0]).toHaveLength(CLOUDFLARE_MAX_FILES_PER_PURGE);
		expect(batches[1]).toHaveLength(4);
		expect(batches[0]).toContain(
			`${ORIGIN}/api/catalog/university-directory?locale=bs`,
		);
		expect(batches[0]).toContain(
			`${ORIGIN}/api/catalog/universities/unsa?locale=en`,
		);
		expect(batches[0]).toContain(
			`${ORIGIN}/api/forum/public/universities/unsa/questions`,
		);
		expect(batches[1]).toContain(
			`${ORIGIN}/api/forum/public/questions/${extraId}/replies`,
		);
	});
});
