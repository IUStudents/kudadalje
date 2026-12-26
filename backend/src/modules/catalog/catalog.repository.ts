import type {
	CatalogSearchQuery,
	CatalogSearchResponse,
	ProgramDetail,
	ProgramDetailParams,
	ProgramListQuery,
	UniversityListQuery,
} from "../../contracts/catalog.js";
import type { PrismaClient } from "../../generated/prisma/client.js";
import type {
	CatalogSearchRow,
	ProgramRow,
	UniversityRow,
} from "./catalog.mapper.js";
import { programCostJoin } from "./program-cost.js";

/** The only place that touches Prisma for the catalog module. */
export class CatalogRepository {
	constructor(private prisma: PrismaClient) {}

	async searchCatalog(
		query: CatalogSearchQuery,
		locale: CatalogSearchResponse["locale"],
	): Promise<CatalogSearchRow[]> {
		return this.prisma.$queryRaw<CatalogSearchRow[]>`
      WITH normalized AS (
        SELECT norm_text(${query.q}) AS value
      ), candidates AS (
        SELECT
          'university'::text AS type,
          u.id,
          u.slug,
          display.name,
          NULL::text AS university_slug,
          NULL::text AS faculty_slug,
          NULL::text AS university_name,
          CASE
            WHEN u.slug = normalized.value THEN 0
            WHEN u.slug ILIKE normalized.value || '%' THEN 1
            WHEN display.name_search = normalized.value THEN 0
            WHEN display.name_search ILIKE normalized.value || '%' THEN 1
            ELSE 2
          END AS match_rank,
          similarity(display.name_search, normalized.value) AS similarity
        FROM universities u
        JOIN university_translations display
          ON display.university_id = u.id AND display.locale = ${locale}
        CROSS JOIN normalized
        WHERE u.status = 'published'
          AND u.deleted = false
          AND (
            u.slug ILIKE '%' || normalized.value || '%'
            OR EXISTS (
              SELECT 1
              FROM university_translations matching
              WHERE matching.university_id = u.id
                AND matching.locale IN ('bs', 'en')
                AND matching.name_search ILIKE '%' || normalized.value || '%'
            )
          )

        UNION ALL

        SELECT
          'program'::text AS type,
          p.id,
          p.slug,
          display.name,
          u.slug AS university_slug,
          fa.slug AS faculty_slug,
          university_display.name AS university_name,
          CASE
            WHEN norm_text(p.short_code) = normalized.value THEN 0
            WHEN norm_text(p.short_code) ILIKE normalized.value || '%' THEN 1
            WHEN display.name_search = normalized.value THEN 0
            WHEN display.name_search ILIKE normalized.value || '%' THEN 1
            ELSE 2
          END AS match_rank,
          similarity(display.name_search, normalized.value) AS similarity
        FROM programs p
        JOIN faculties fa
          ON fa.id = p.faculty_id
        JOIN universities u
          ON u.id = fa.university_id
        JOIN program_translations display
          ON display.program_id = p.id AND display.locale = ${locale}
        JOIN university_translations university_display
          ON university_display.university_id = u.id
         AND university_display.locale = ${locale}
        CROSS JOIN normalized
        WHERE p.status = 'published'
          AND p.deleted = false
          AND fa.status = 'published'
          AND fa.deleted = false
          AND u.status = 'published'
          AND u.deleted = false
          AND (
            norm_text(p.short_code) ILIKE '%' || normalized.value || '%'
            OR EXISTS (
              SELECT 1
              FROM program_translations matching
              WHERE matching.program_id = p.id
                AND matching.locale IN ('bs', 'en')
                AND matching.name_search ILIKE '%' || normalized.value || '%'
            )
          )
      )
      SELECT type, id, slug, name, university_slug, faculty_slug, university_name
      FROM candidates
      ORDER BY match_rank, similarity DESC, name, id
      LIMIT ${query.limit}
    `;
	}

	async searchUniversities(
		query: UniversityListQuery,
	): Promise<{ items: UniversityRow[]; total: number }> {
		const { search, sector, page = 1, pageSize = 20 } = query;
		const skip = (page - 1) * pageSize;

		// Raw SQL: search on the generated name_search column via pg_trgm.
		const rows = await this.prisma.$queryRaw<UniversityRow[]>`
      SELECT u.id, u.code, u.slug, ut.name, u.sector, u.status, u.address,
             u.website_url, u.logo_url
      FROM universities u
      JOIN university_translations ut ON ut.university_id = u.id AND ut.locale = 'bs'
      WHERE u.deleted = false
        AND (${sector ?? null}::text IS NULL OR u.sector = ${sector ?? null})
        AND (${search ?? null}::text IS NULL OR ut.name_search ILIKE '%' || ${search ?? null} || '%')
      ORDER BY ut.name
      LIMIT ${pageSize} OFFSET ${skip}
    `;

		const totalRows = await this.prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*)::bigint AS count
      FROM universities u
      JOIN university_translations ut ON ut.university_id = u.id AND ut.locale = 'bs'
      WHERE u.deleted = false
        AND (${sector ?? null}::text IS NULL OR u.sector = ${sector ?? null})
        AND (${search ?? null}::text IS NULL OR ut.name_search ILIKE '%' || ${search ?? null} || '%')
    `;

		return { items: rows, total: Number(totalRows[0]?.count ?? 0) };
	}

	async listPublicDirectory(locale: "bs" | "en") {
		return this.prisma.university.findMany({
			where: { status: "published", deleted: false },
			select: {
				id: true,
				code: true,
				slug: true,
				sector: true,
				status: true,
				address: true,
				websiteUrl: true,
				logoUrl: true,
				universityTranslations: {
					where: { locale: { in: [locale, "bs"] } },
					select: { locale: true, name: true, about: true },
				},
			},
		});
	}

	async findUniversityDetail(slug: string, locale: "bs" | "en") {
		return this.prisma.university.findFirst({
			where: { slug, status: "published", deleted: false },
			select: {
				id: true,
				code: true,
				slug: true,
				sector: true,
				status: true,
				address: true,
				websiteUrl: true,
				logoUrl: true,
				latitude: true,
				longitude: true,
				placeId: true,
				backdropUrl: true,
				universityTranslations: {
					where: { locale: { in: [locale, "bs"] } },
					select: { locale: true, name: true, about: true },
				},
				faculty: {
					where: { status: "published", deleted: false },
					orderBy: [{ slug: "asc" }, { id: "asc" }],
					select: {
						id: true,
						slug: true,
						status: true,
						latitude: true,
						longitude: true,
						placeId: true,
						facultyTranslations: {
							where: { locale: { in: [locale, "bs"] } },
							select: { locale: true, name: true },
						},
						programs: {
							where: { status: "published", deleted: false },
							orderBy: [{ slug: "asc" }, { id: "asc" }],
							select: {
								id: true,
								slug: true,
								level: true,
								ects: true,
								teachingLanguage: true,
								status: true,
								programTranslations: {
									where: { locale: { in: [locale, "bs"] } },
									select: { locale: true, name: true },
								},
							},
						},
					},
				},
			},
		});
	}

	async findProgramDetail(
		{ uni, faculty, program }: ProgramDetailParams,
		locale: "bs" | "en",
	): Promise<ProgramDetail | undefined> {
		const rows = await this.prisma.$queryRaw<ProgramDetail[]>`
      SELECT p.id, p.slug, pt.name, p.level, p.ects, p.status,
             p.teaching_language AS "teachingLanguage",
             p.duration_semesters AS "durationSemesters",
             p.has_entrance_exam AS "hasEntranceExam",
             pt.content AS description,
             cost.tuition_bam AS "tuitionBam",
             cost.has_budget_places AS "hasBudgetPlaces",
             ft.name AS "facultyName",
             u.code AS "universityCode",
             ut.name AS "universityName"
      FROM programs p
      JOIN faculties f ON f.id = p.faculty_id
      JOIN universities u ON u.id = f.university_id
      JOIN program_translations pt ON pt.program_id = p.id AND pt.locale = ${locale}
      JOIN faculty_translations ft ON ft.faculty_id = f.id AND ft.locale = ${locale}
      JOIN university_translations ut ON ut.university_id = u.id AND ut.locale = ${locale}
      ${programCostJoin}
      WHERE u.slug = ${uni} AND f.slug = ${faculty} AND p.slug = ${program}
        AND NOT p.deleted AND p.status <> 'archived'
        AND NOT f.deleted AND f.status <> 'archived'
        AND NOT u.deleted AND u.status <> 'archived'
    `;
		return rows[0];
	}

	async searchPrograms(
		query: ProgramListQuery,
	): Promise<{ items: ProgramRow[]; total: number }> {
		const { search, level, universitySlug, page = 1, pageSize = 20 } = query;
		const skip = (page - 1) * pageSize;

		const rows = await this.prisma.$queryRaw<ProgramRow[]>`
      SELECT p.id, p.slug, pt.name, p.level, p.ects, p.teaching_language, p.status
      FROM programs p
      JOIN faculties fa ON fa.id = p.faculty_id
      JOIN universities u ON u.id = fa.university_id
      JOIN program_translations pt ON pt.program_id = p.id AND pt.locale = 'bs'
      WHERE p.deleted = false
        AND (${level ?? null}::text IS NULL OR p.level = ${level ?? null})
        AND (${universitySlug ?? null}::text IS NULL OR u.slug = ${universitySlug ?? null})
        AND (${search ?? null}::text IS NULL OR pt.name_search ILIKE '%' || ${search ?? null} || '%')
      ORDER BY pt.name
      LIMIT ${pageSize} OFFSET ${skip}
    `;

		const totalRows = await this.prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*)::bigint AS count
      FROM programs p
      JOIN faculties fa ON fa.id = p.faculty_id
      JOIN universities u ON u.id = fa.university_id
      JOIN program_translations pt ON pt.program_id = p.id AND pt.locale = 'bs'
      WHERE p.deleted = false
        AND (${level ?? null}::text IS NULL OR p.level = ${level ?? null})
        AND (${universitySlug ?? null}::text IS NULL OR u.slug = ${universitySlug ?? null})
        AND (${search ?? null}::text IS NULL OR pt.name_search ILIKE '%' || ${search ?? null} || '%')
    `;

		return { items: rows, total: Number(totalRows[0]?.count ?? 0) };
	}
}
