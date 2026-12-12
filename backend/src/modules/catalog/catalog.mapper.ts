import type {
	ProgramSummary,
	UniversityDetail,
	UniversitySummary,
} from "../../contracts/catalog.js";
import type {
	Faculty,
	Prisma,
	University,
} from "../../generated/prisma/client.js";

type UniversityRowWithRelations = University & {
	universityTranslations: Array<{ name: string }>;
	faculty: Array<Faculty & { facultyTranslations: Array<{ name: string }> }>;
};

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
	};
}

export function toUniversityDetail(
	uni: UniversityRowWithRelations,
): UniversityDetail {
	return {
		id: uni.id,
		code: uni.code,
		slug: uni.slug,
		name: uni.universityTranslations[0]?.name ?? uni.code,
		sector: uni.sector as UniversityDetail["sector"],
		status: uni.status as UniversityDetail["status"],
		address: uni.address,
		websiteUrl: uni.websiteUrl,
		logoUrl: uni.logoUrl,
		latitude: uni.latitude,
		longitude: uni.longitude,
		faculties: uni.faculty.map((f) => ({
			id: f.id,
			slug: f.slug,
			name: f.facultyTranslations[0]?.name ?? f.slug,
			status: f.status as "draft" | "published" | "archived",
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
