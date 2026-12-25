import type {
	CatalogSearchQuery,
	CatalogSearchResponse,
	ProgramDetail,
	ProgramDetailParams,
	ProgramListQuery,
	UniversityDetail,
	UniversityListQuery,
} from "../../contracts/catalog.js";
import { localeSchema } from "../../contracts/common.js";
import { NotFoundError } from "../../lib/errors.js";
import type { Paginated } from "../../lib/pagination.js";
import { toPage } from "../../lib/pagination.js";
import {
	toCatalogSearchItem,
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

	async getUniversityBySlug(slug: string): Promise<UniversityDetail> {
		const uni = await this.repo.findUniversityDetail(slug);
		if (!uni) throw new NotFoundError("University not found");
		return toUniversityDetail(uni);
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
}
