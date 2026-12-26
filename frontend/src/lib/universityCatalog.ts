import type { Locale } from "./locale";
import {
	type FetchPublicJsonOptions,
	fetchPublicJson,
	PublicApiNotFoundError,
	PublicApiProtocolError,
} from "./publicApi";

const UUID_PATTERN =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type UniversitySector = "public" | "private";
export type CatalogStatus = "draft" | "published" | "archived";
export type ProgramLevel = "bachelor" | "master" | "doctorate" | "integrated";

export interface PublicUniversitySummary {
	id: string;
	code: string;
	slug: string;
	name: string;
	sector: UniversitySector;
	status: CatalogStatus;
	address: string;
	websiteUrl: string | null;
	logoUrl: string | null;
	backdropUrl: string | null;
}

export interface PublicProgramSummary {
	id: string;
	slug: string;
	name: string;
	level: ProgramLevel;
	ects: number | null;
	teachingLanguage: Locale;
	status: CatalogStatus;
}

export interface PublicFacultyDetail {
	id: string;
	slug: string;
	name: string;
	status: CatalogStatus;
	latitude: number;
	longitude: number;
	placeId: string | null;
	programs: PublicProgramSummary[];
}

export interface PublicUniversityDetail extends PublicUniversitySummary {
	locale: Locale;
	about: string | null;
	latitude: number;
	longitude: number;
	placeId: string | null;
	faculties: PublicFacultyDetail[];
}

export interface PublicProgramDetail extends PublicProgramSummary {
	durationSemesters: number | null;
	hasEntranceExam: boolean | null;
	description: string;
	tuitionBam: number | null;
	hasBudgetPlaces: boolean;
	facultyName: string;
	universityCode: string;
	universityName: string;
}

export interface UniversityDirectoryResponse {
	locale: Locale;
	items: PublicUniversitySummary[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLocale(value: unknown): value is Locale {
	return value === "bs" || value === "en";
}

function isSector(value: unknown): value is UniversitySector {
	return value === "public" || value === "private";
}

function isCatalogStatus(value: unknown): value is CatalogStatus {
	return value === "draft" || value === "published" || value === "archived";
}

function isProgramLevel(value: unknown): value is ProgramLevel {
	return (
		value === "bachelor" ||
		value === "master" ||
		value === "doctorate" ||
		value === "integrated"
	);
}

function isNullableString(value: unknown): value is string | null {
	return value === null || typeof value === "string";
}

function isFiniteNumber(value: unknown): value is number {
	return typeof value === "number" && Number.isFinite(value);
}

function decodeUniversitySummary(value: unknown): PublicUniversitySummary {
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("University summary must be an object"),
		);
	}
	const {
		id,
		code,
		slug,
		name,
		sector,
		status,
		address,
		websiteUrl,
		logoUrl,
		backdropUrl,
	} = value;
	if (
		typeof id !== "string" ||
		!UUID_PATTERN.test(id) ||
		typeof code !== "string" ||
		code.length === 0 ||
		typeof slug !== "string" ||
		!SLUG_PATTERN.test(slug) ||
		typeof name !== "string" ||
		name.length === 0 ||
		!isSector(sector) ||
		!isCatalogStatus(status) ||
		typeof address !== "string" ||
		!isNullableString(websiteUrl) ||
		!isNullableString(logoUrl) ||
		!isNullableString(backdropUrl)
	) {
		throw new PublicApiProtocolError(
			new Error("Invalid university summary shape"),
		);
	}
	return {
		id,
		code,
		slug,
		name,
		sector,
		status,
		address,
		websiteUrl,
		logoUrl,
		backdropUrl,
	};
}

function decodeProgramSummary(value: unknown): PublicProgramSummary {
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("Program summary must be an object"),
		);
	}
	const { id, slug, name, level, ects, teachingLanguage, status } = value;
	if (
		typeof id !== "string" ||
		!UUID_PATTERN.test(id) ||
		typeof slug !== "string" ||
		!SLUG_PATTERN.test(slug) ||
		typeof name !== "string" ||
		name.length === 0 ||
		!isProgramLevel(level) ||
		!(ects === null || (typeof ects === "number" && Number.isInteger(ects))) ||
		!isLocale(teachingLanguage) ||
		!isCatalogStatus(status)
	) {
		throw new PublicApiProtocolError(
			new Error("Invalid program summary shape"),
		);
	}
	return { id, slug, name, level, ects, teachingLanguage, status };
}

function decodeFacultyDetail(value: unknown): PublicFacultyDetail {
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("Faculty detail must be an object"),
		);
	}
	const { id, slug, name, status, latitude, longitude, placeId, programs } =
		value;
	if (
		typeof id !== "string" ||
		!UUID_PATTERN.test(id) ||
		typeof slug !== "string" ||
		!SLUG_PATTERN.test(slug) ||
		typeof name !== "string" ||
		name.length === 0 ||
		!isCatalogStatus(status) ||
		!isFiniteNumber(latitude) ||
		!isFiniteNumber(longitude) ||
		!isNullableString(placeId) ||
		!Array.isArray(programs)
	) {
		throw new PublicApiProtocolError(new Error("Invalid faculty detail shape"));
	}
	return {
		id,
		slug,
		name,
		status,
		latitude,
		longitude,
		placeId,
		programs: programs.map(decodeProgramSummary),
	};
}

export function isCatalogSlug(value: string): boolean {
	return SLUG_PATTERN.test(value);
}

export function universityDirectoryPath(locale: Locale): string {
	if (!isLocale(locale)) {
		throw new PublicApiProtocolError(new Error("Invalid catalog locale"));
	}
	return `/api/catalog/university-directory?locale=${locale}`;
}

export function universityDetailPath(slug: string, locale: Locale): string {
	if (!isLocale(locale)) {
		throw new PublicApiProtocolError(new Error("Invalid catalog locale"));
	}
	if (!SLUG_PATTERN.test(slug)) {
		throw new PublicApiNotFoundError(`/api/catalog/universities/${slug}`);
	}
	return `/api/catalog/universities/${encodeURIComponent(slug)}?locale=${locale}`;
}

export function decodeUniversityDirectory(
	value: unknown,
	expectedLocale: Locale,
): UniversityDirectoryResponse {
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("University directory response must be an object"),
		);
	}
	if (value.locale !== expectedLocale || !Array.isArray(value.items)) {
		throw new PublicApiProtocolError(
			new Error("University directory locale or items mismatch"),
		);
	}
	return {
		locale: expectedLocale,
		items: value.items.map(decodeUniversitySummary),
	};
}

export function decodeUniversityDetail(
	value: unknown,
	expectedSlug: string,
	expectedLocale: Locale,
): PublicUniversityDetail {
	const summary = decodeUniversitySummary(value);
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("University detail response must be an object"),
		);
	}
	const { locale, about, latitude, longitude, placeId, faculties } = value;
	if (
		summary.slug !== expectedSlug ||
		locale !== expectedLocale ||
		!isNullableString(about) ||
		!isFiniteNumber(latitude) ||
		!isFiniteNumber(longitude) ||
		!isNullableString(placeId) ||
		!Array.isArray(faculties)
	) {
		throw new PublicApiProtocolError(
			new Error("Invalid university detail shape or identity mismatch"),
		);
	}
	return {
		...summary,
		locale: expectedLocale,
		about,
		latitude,
		longitude,
		placeId,
		faculties: faculties.map(decodeFacultyDetail),
	};
}

export async function fetchUniversityDirectory(
	locale: Locale,
	options: FetchPublicJsonOptions = {},
): Promise<UniversityDirectoryResponse> {
	const payload = await fetchPublicJson(
		universityDirectoryPath(locale),
		options,
	);
	return decodeUniversityDirectory(payload, locale);
}

export function programDetailPath(
	{ uni, faculty, program }: { uni: string; faculty: string; program: string },
	locale: Locale,
): string {
	if (!isLocale(locale)) {
		throw new PublicApiProtocolError(new Error("Invalid catalog locale"));
	}
	if (
		!SLUG_PATTERN.test(uni) ||
		!SLUG_PATTERN.test(faculty) ||
		!SLUG_PATTERN.test(program)
	) {
		throw new PublicApiNotFoundError(
			`/api/catalog/programs/${uni}/${faculty}/${program}`,
		);
	}
	const path = [uni, faculty, program].map(encodeURIComponent).join("/");
	return `/api/catalog/programs/${path}?locale=${locale}`;
}

export function decodeProgramDetail(value: unknown): PublicProgramDetail {
	const summary = decodeProgramSummary(value);
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("Program detail response must be an object"),
		);
	}
	const {
		durationSemesters,
		hasEntranceExam,
		description,
		tuitionBam,
		hasBudgetPlaces,
		facultyName,
		universityCode,
		universityName,
	} = value;
	if (
		!(
			durationSemesters === null ||
			(typeof durationSemesters === "number" &&
				Number.isInteger(durationSemesters))
		) ||
		!(hasEntranceExam === null || typeof hasEntranceExam === "boolean") ||
		typeof description !== "string" ||
		!(tuitionBam === null || isFiniteNumber(tuitionBam)) ||
		typeof hasBudgetPlaces !== "boolean" ||
		typeof facultyName !== "string" ||
		facultyName.length === 0 ||
		typeof universityCode !== "string" ||
		universityCode.length === 0 ||
		typeof universityName !== "string" ||
		universityName.length === 0
	) {
		throw new PublicApiProtocolError(new Error("Invalid program detail shape"));
	}
	return {
		...summary,
		durationSemesters,
		hasEntranceExam,
		description,
		tuitionBam,
		hasBudgetPlaces,
		facultyName,
		universityCode,
		universityName,
	};
}

export async function fetchUniversityDetail(
	slug: string,
	locale: Locale,
	options: FetchPublicJsonOptions = {},
): Promise<PublicUniversityDetail> {
	const payload = await fetchPublicJson(
		universityDetailPath(slug, locale),
		options,
	);
	return decodeUniversityDetail(payload, slug, locale);
}

export async function fetchProgramDetail(
	params: { uni: string; faculty: string; program: string },
	locale: Locale,
	options: FetchPublicJsonOptions = {},
): Promise<PublicProgramDetail> {
	const payload = await fetchPublicJson(
		programDetailPath(params, locale),
		options,
	);
	return decodeProgramDetail(payload);
}
