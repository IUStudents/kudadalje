import type {
	CatalogSearchItem,
	ProgramSummary,
	UniversityDetail,
	UniversitySummary,
} from "../../contracts/catalog.js";
import type { Prisma, University } from "../../generated/prisma/client.js";
import type { CatalogRepository } from "./catalog.repository.js";

export function toUniversitySummary(
	u: Pick<
		University,
		| "id"
		| "code"
		| "slug"
		| "sector"
		| "status"
		| "address"
		| "websiteUrl"
		| "logoUrl"
		| "backdropUrl"
	> & { name: string },
): UniversitySummary {
	return {
		id: u.id,
		code: u.code,
		slug: u.slug,
		name: u.name,
		sector: u.sector as UniversitySummary["sector"],
		status: u.status as UniversitySummary["status"],
		address: u.address,
		websiteUrl: u.websiteUrl,
		logoUrl: u.logoUrl,
		backdropUrl: u.backdropUrl,
	};
}

type DirectoryRow = Awaited<
	ReturnType<CatalogRepository["listPublicDirectory"]>
>[number];
type DetailRow = NonNullable<
	Awaited<ReturnType<CatalogRepository["findUniversityDetail"]>>
>;
type Locale = "bs" | "en";

function translatedName(
	rows: Array<{ locale: string; name: string }>,
	locale: Locale,
	fallback: string,
) {
	return (
		rows.find((row) => row.locale === locale)?.name ??
		rows.find((row) => row.locale === "bs")?.name ??
		fallback
	);
}

export function toDirectorySummary(
	uni: DirectoryRow,
	locale: Locale,
): UniversitySummary {
	return toUniversitySummary({
		...uni,
		name: translatedName(uni.universityTranslations, locale, uni.code),
	});
}

export function toUniversityDetail(
	uni: DetailRow,
	locale: Locale,
): UniversityDetail {
	const about =
		uni.universityTranslations.find((row) => row.locale === locale)?.about ??
		uni.universityTranslations.find((row) => row.locale === "bs")?.about ??
		null;
	return {
		...toDirectorySummary(uni, locale),
		locale,
		about,
		latitude: uni.latitude,
		longitude: uni.longitude,
		placeId: uni.placeId,
		faculties: uni.faculty.map((f) => ({
			id: f.id,
			slug: f.slug,
			name: translatedName(f.facultyTranslations, locale, f.slug),
			status: f.status as UniversityDetail["faculties"][number]["status"],
			latitude: f.latitude,
			longitude: f.longitude,
			placeId: f.placeId,
			programs: f.programs.map((p) => ({
				id: p.id,
				slug: p.slug,
				name: translatedName(p.programTranslations, locale, p.slug),
				level: p.level as ProgramSummary["level"],
				ects: p.ects,
				teachingLanguage:
					p.teachingLanguage as ProgramSummary["teachingLanguage"],
				status: p.status as ProgramSummary["status"],
			})),
		})),
	};
}

export interface ProgramRow {
	id: string;
	slug: string;
	name: string;
	level: string;
	ects: number | null;
	teaching_language: string;
	status: string;
}

export interface UniversityRow {
	id: string;
	code: string;
	slug: string;
	name: string;
	sector: string;
	status: string;
	address: string;
	website_url: string | null;
	logo_url: string | null;
	backdrop_url: string | null;
}

export interface CatalogSearchUniversityRow {
	type: "university";
	id: string;
	slug: string;
	name: string;
	university_slug: null;
	faculty_slug: null;
	university_name: null;
}

export interface CatalogSearchProgramRow {
	type: "program";
	id: string;
	slug: string;
	name: string;
	university_slug: string;
	faculty_slug: string;
	university_name: string;
}

export type CatalogSearchRow =
	CatalogSearchUniversityRow | CatalogSearchProgramRow;

export function toCatalogSearchItem(row: CatalogSearchRow): CatalogSearchItem {
	if (row.type === "university") {
		return {
			type: "university",
			id: row.id,
			slug: row.slug,
			name: row.name,
		};
	}

	return {
		type: "program",
		id: row.id,
		slug: row.slug,
		name: row.name,
		universitySlug: row.university_slug,
		facultySlug: row.faculty_slug,
		universityName: row.university_name,
	};
}

export function toUniversitySummaryFromRow(
	row: UniversityRow,
): UniversitySummary {
	return {
		id: row.id,
		code: row.code,
		slug: row.slug,
		name: row.name,
		sector: row.sector as UniversitySummary["sector"],
		status: row.status as UniversitySummary["status"],
		address: row.address,
		websiteUrl: row.website_url,
		logoUrl: row.logo_url,
		backdropUrl: row.backdrop_url,
	};
}

export function toProgramSummary(row: ProgramRow): ProgramSummary {
	return {
		id: row.id,
		slug: row.slug,
		name: row.name,
		level: row.level as ProgramSummary["level"],
		ects: row.ects,
		teachingLanguage:
			row.teaching_language as ProgramSummary["teachingLanguage"],
		status: row.status as ProgramSummary["status"],
	};
}

export type { Prisma };
