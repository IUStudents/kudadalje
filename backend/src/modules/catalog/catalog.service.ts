import type {
	CatalogCachePurgeBody,
	CatalogCachePurgeResponse,
	CatalogSearchQuery,
	CatalogSearchResponse,
	ProgramDetail,
	ProgramDetailParams,
	ProgramListQuery,
	UniversityDetail,
	UniversityListQuery,
} from "../../contracts/catalog.js";
import { localeSchema } from "../../contracts/common.js";
import {
	buildCanonicalPublicPath,
	buildCanonicalPublicPurgeUrl,
	type CachePurgeProvider,
	type CanonicalPublicTarget,
	CLOUDFLARE_MAX_FILES_PER_PURGE,
} from "../../lib/cloudflare-purge.js";
import { NotFoundError } from "../../lib/errors.js";
import type { Paginated } from "../../lib/pagination.js";
import { toPage } from "../../lib/pagination.js";
import {
	toCatalogSearchItem,
	toDirectorySummary,
	toProgramSummary,
	toUniversityDetail,
	toUniversitySummaryFromRow,
} from "./catalog.mapper.js";
import type { CatalogRepository } from "./catalog.repository.js";

/** Business rules for the catalog. Takes/returns contract types only. */
export class CatalogService {
	constructor(private repo: CatalogRepository) {}

	async searchCatalog(
		query: CatalogSearchQuery,
		localeCookie?: string,
	): Promise<CatalogSearchResponse> {
		const normalizedQuery = query.q.trim().replace(/\s+/g, " ");
		const locale =
			query.locale ?? localeSchema.safeParse(localeCookie).data ?? "bs";
		const rows = await this.repo.searchCatalog(
			{ ...query, q: normalizedQuery },
			locale,
		);

		return {
			query: normalizedQuery,
			locale,
			items: rows.map(toCatalogSearchItem),
		};
	}

	async listUniversities(
		query: UniversityListQuery,
	): Promise<Paginated<ReturnType<typeof toUniversitySummaryFromRow>>> {
		const { items, total } = await this.repo.searchUniversities(query);
		const page = toPage(query);
		return {
			items: items.map(toUniversitySummaryFromRow),
			page: page.page,
			pageSize: page.pageSize,
			total,
		};
	}

	async listPublicDirectory(locale: "bs" | "en") {
		const rows = await this.repo.listPublicDirectory(locale);
		const items = rows.map((row) => toDirectorySummary(row, locale));
		items.sort(
			(a, b) =>
				a.name.localeCompare(b.name, locale) || a.slug.localeCompare(b.slug),
		);
		return { locale, items };
	}

	async getUniversityBySlug(
		slug: string,
		requestedLocale?: "bs" | "en",
		localeCookie?: string,
	): Promise<UniversityDetail> {
		const locale =
			requestedLocale ?? localeSchema.safeParse(localeCookie).data ?? "bs";
		const uni = await this.repo.findUniversityDetail(slug, locale);
		if (!uni) throw new NotFoundError("University not found");
		return toUniversityDetail(uni, locale);
	}

	async getProgram(
		params: ProgramDetailParams,
		locale: "bs" | "en",
	): Promise<ProgramDetail> {
		const program = await this.repo.findProgramDetail(params, locale);
		if (!program) throw new NotFoundError("Program not found");
		return program;
	}

	async listPrograms(
		query: ProgramListQuery,
	): Promise<Paginated<ReturnType<typeof toProgramSummary>>> {
		const { items, total } = await this.repo.searchPrograms(query);
		const page = toPage(query);
		return {
			items: items.map(toProgramSummary),
			page: page.page,
			pageSize: page.pageSize,
			total,
		};
	}

	async purgeCatalogCache(
		input: CatalogCachePurgeBody,
		options: {
			enabled: boolean;
			publicApiOrigin?: string | undefined;
			provider?: CachePurgeProvider | undefined;
		},
	): Promise<CatalogCachePurgeResponse> {
		const rawTargets: CanonicalPublicTarget[] = [
			{ kind: "catalog_directory", locale: "bs" },
			{ kind: "catalog_directory", locale: "en" },
		];

		if (input.action === "university_updated") {
			rawTargets.push(
				{ kind: "catalog_university", slug: input.slug, locale: "bs" },
				{ kind: "catalog_university", slug: input.slug, locale: "en" },
			);
		} else if (input.action === "university_renamed") {
			rawTargets.push(
				{ kind: "catalog_university", slug: input.oldSlug, locale: "bs" },
				{ kind: "catalog_university", slug: input.oldSlug, locale: "en" },
				{ kind: "catalog_university", slug: input.newSlug, locale: "bs" },
				{ kind: "catalog_university", slug: input.newSlug, locale: "en" },
			);
			if (input.includeForumFeed) {
				rawTargets.push({ kind: "forum_questions", slug: input.oldSlug });
			}
		} else if (input.action === "university_withdrawn") {
			rawTargets.push(
				{ kind: "catalog_university", slug: input.slug, locale: "bs" },
				{ kind: "catalog_university", slug: input.slug, locale: "en" },
				{ kind: "forum_questions", slug: input.slug },
			);
			const dbQuestionIds = await this.repo.listQuestionIdsByUniversitySlug(
				input.slug,
			);
			const allQuestionIds = new Set([...dbQuestionIds, ...input.questionIds]);
			for (const questionId of allQuestionIds) {
				rawTargets.push({ kind: "forum_replies", questionId });
			}
		}

		const uniqueByPath = new Map<string, CanonicalPublicTarget>();
		for (const target of rawTargets) {
			uniqueByPath.set(buildCanonicalPublicPath(target), target);
		}
		const entries = [...uniqueByPath.entries()];

		if (!options.enabled) {
			return {
				action: input.action,
				enabled: false,
				purgedCount: 0,
				failedCount: 0,
				skippedCount: entries.length,
				targets: entries.map(([path]) => ({ path, status: "skipped" })),
			};
		}

		if (!options.publicApiOrigin || !options.provider?.purgeCanonicalUrls) {
			return {
				action: input.action,
				enabled: true,
				purgedCount: 0,
				failedCount: entries.length,
				skippedCount: 0,
				targets: entries.map(([path]) => ({
					path,
					status: "failed",
					errorCode: "missing_credentials",
				})),
			};
		}

		const resolved: Array<{ path: string; url: string }> = [];
		const targetResults: CatalogCachePurgeResponse["targets"] = [];
		for (const [path, target] of entries) {
			try {
				const url = buildCanonicalPublicPurgeUrl(
					options.publicApiOrigin,
					target,
				);
				resolved.push({ path, url });
			} catch {
				targetResults.push({
					path,
					status: "failed",
					errorCode: "invalid_target",
				});
			}
		}

		let purgedCount = 0;
		let failedCount = targetResults.length;
		for (let i = 0; i < resolved.length; i += CLOUDFLARE_MAX_FILES_PER_PURGE) {
			const batch = resolved.slice(i, i + CLOUDFLARE_MAX_FILES_PER_PURGE);
			const result = await options.provider.purgeCanonicalUrls(
				batch.map((item) => item.url),
			);
			if (result.ok) {
				purgedCount += batch.length;
				for (const item of batch) {
					targetResults.push({ path: item.path, status: "purged" });
				}
			} else {
				failedCount += batch.length;
				for (const item of batch) {
					targetResults.push({
						path: item.path,
						status: "failed",
						errorCode: result.errorCode,
					});
				}
			}
		}

		return {
			action: input.action,
			enabled: true,
			purgedCount,
			failedCount,
			skippedCount: 0,
			targets: targetResults,
		};
	}
}
