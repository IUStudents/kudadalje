import { z } from "zod";
import { CATALOG_SEARCH } from "../config/constants.js";
import {
	localeSchema,
	pageParamsSchema,
	slugSchema,
	uuidSchema,
} from "./common.js";

export const universitySummarySchema = z.object({
	id: uuidSchema,
	code: z.string(),
	slug: slugSchema,
	name: z.string(),
	sector: z.enum(["public", "private"]),
	status: z.enum(["draft", "published", "archived"]),
	address: z.string(),
	websiteUrl: z.string().nullable(),
	logoUrl: z.string().nullable(),
});

export type UniversitySummary = z.infer<typeof universitySummarySchema>;

export const facultySummarySchema = z.object({
	id: uuidSchema,
	slug: slugSchema,
	name: z.string(),
	status: z.enum(["draft", "published", "archived"]),
});

export type FacultySummary = z.infer<typeof facultySummarySchema>;

export const programSummarySchema = z.object({
	id: uuidSchema,
	slug: slugSchema,
	name: z.string(),
	level: z.enum(["bachelor", "master", "doctorate", "integrated"]),
	ects: z.number().int().nullable(),
	teachingLanguage: z.enum(["bs", "en"]),
	status: z.enum(["draft", "published", "archived"]),
});

export type ProgramSummary = z.infer<typeof programSummarySchema>;

export const universityDirectoryQuerySchema = z.strictObject({
	locale: localeSchema,
});
export const universityDetailQuerySchema = z.strictObject({
	locale: localeSchema.optional(),
});
export const universityDirectoryResponseSchema = z.object({
	locale: localeSchema,
	items: z.array(universitySummarySchema),
});

export const universityDetailSchema = universitySummarySchema.extend({
	locale: localeSchema,
	about: z.string().nullable(),
	latitude: z.number(),
	longitude: z.number(),
	placeId: z.string().nullable(),
	backdropUrl: z.string().nullable(),
	faculties: z.array(
		facultySummarySchema.extend({
			latitude: z.number(),
			longitude: z.number(),
			placeId: z.string().nullable(),
			programs: z.array(programSummarySchema),
		}),
	),
});

export type UniversityDetail = z.infer<typeof universityDetailSchema>;

export const universityListQuerySchema = pageParamsSchema.extend({
	search: z.string().min(1).max(120).optional(),
	sector: z.enum(["public", "private"]).optional(),
});

export type UniversityListQuery = z.infer<typeof universityListQuerySchema>;

export const universityBySlugParamsSchema = z.object({
	slug: slugSchema,
});

export type UniversityBySlugParams = z.infer<
	typeof universityBySlugParamsSchema
>;

export const programListQuerySchema = pageParamsSchema.extend({
	search: z.string().min(1).max(120).optional(),
	universitySlug: slugSchema.optional(),
	level: z.enum(["bachelor", "master", "doctorate", "integrated"]).optional(),
	language: localeSchema.optional(),
});

export type ProgramListQuery = z.infer<typeof programListQuerySchema>;

export const programDetailParamsSchema = z.object({
	uni: slugSchema,
	faculty: slugSchema,
	program: slugSchema,
});

export type ProgramDetailParams = z.infer<typeof programDetailParamsSchema>;

export const programDetailQuerySchema = z.object({
	locale: localeSchema.default("bs"),
});

export const programDetailSchema = programSummarySchema.extend({
	durationSemesters: z.number().int().nullable(),
	hasEntranceExam: z.boolean().nullable(),
	description: z.string(),
	/** Yearly full-time tuition; null when unknown. */
	tuitionBam: z.number().nullable(),
	hasBudgetPlaces: z.boolean(),
	facultyName: z.string(),
	universityCode: z.string(),
	universityName: z.string(),
});

export type ProgramDetail = z.infer<typeof programDetailSchema>;

export const compareQuerySchema = z.object({
	ids: z.array(uuidSchema).min(2).max(4),
});

export type CompareQuery = z.infer<typeof compareQuerySchema>;

export const compareItemSchema = programSummarySchema.extend({
	facultyId: uuidSchema,
	facultyName: z.string(),
	universitySlug: slugSchema,
	durationSemesters: z.number().int().nullable(),
	hasEntranceExam: z.boolean().nullable(),
	description: z.string().nullable(),
});

export type CompareItem = z.infer<typeof compareItemSchema>;

const normalizedSearchQuerySchema = z
	.string()
	.trim()
	.transform((value) => value.replace(/\s+/g, " "))
	.pipe(
		z
			.string()
			.min(CATALOG_SEARCH.MIN_QUERY_LENGTH)
			.max(CATALOG_SEARCH.MAX_QUERY_LENGTH),
	);

export const catalogSearchQuerySchema = z.object({
	q: normalizedSearchQuerySchema,
	locale: localeSchema.optional(),
	limit: z.coerce
		.number()
		.int()
		.min(CATALOG_SEARCH.MIN_LIMIT)
		.max(CATALOG_SEARCH.MAX_LIMIT)
		.default(CATALOG_SEARCH.DEFAULT_LIMIT),
});

export type CatalogSearchQuery = z.infer<typeof catalogSearchQuerySchema>;

export const catalogSearchUniversityItemSchema = z.object({
	type: z.literal("university"),
	id: uuidSchema,
	slug: slugSchema,
	name: z.string(),
});

export type CatalogSearchUniversityItem = z.infer<
	typeof catalogSearchUniversityItemSchema
>;

export const catalogSearchProgramItemSchema = z.object({
	type: z.literal("program"),
	id: uuidSchema,
	slug: slugSchema,
	name: z.string(),
	universitySlug: slugSchema,
	facultySlug: slugSchema,
	universityName: z.string(),
});

export type CatalogSearchProgramItem = z.infer<
	typeof catalogSearchProgramItemSchema
>;

export const catalogSearchItemSchema = z.discriminatedUnion("type", [
	catalogSearchUniversityItemSchema,
	catalogSearchProgramItemSchema,
]);

export type CatalogSearchItem = z.infer<typeof catalogSearchItemSchema>;

export const catalogSearchResponseSchema = z.object({
	query: z.string(),
	locale: localeSchema,
	items: z.array(catalogSearchItemSchema),
});

export type CatalogSearchResponse = z.infer<typeof catalogSearchResponseSchema>;
