import { z } from "zod";
import {
	localeSchema,
	pageParamsSchema,
	slugSchema,
	uuidSchema,
} from "./common.js";

export const adminUniversityBodySchema = z.object({
	code: z.string().min(1).max(50),
	slug: slugSchema,
	sector: z.enum(["public", "private"]),
	status: z.enum(["draft", "published", "archived"]).default("draft"),
	address: z.string().min(1),
	latitude: z.number().min(-90).max(90),
	longitude: z.number().min(-180).max(180),
	logoUrl: z.string().url().nullable(),
	backdropUrl: z.string().url().nullable(),
	websiteUrl: z.string().url().nullable(),
	contactEmail: z.string().email().nullable(),
	contactPhone: z.string().nullable(),
	name: z.string().min(1),
	about: z.string().nullable().optional(),
	locale: localeSchema.default("bs"),
});

export type AdminUniversityBody = z.infer<typeof adminUniversityBodySchema>;

export const adminFacultyBodySchema = z.object({
	universitySlug: slugSchema,
	slug: slugSchema,
	status: z.enum(["draft", "published", "archived"]).default("draft"),
	latitude: z.number().min(-90).max(90),
	longitude: z.number().min(-180).max(180),
	name: z.string().min(1),
	locale: localeSchema.default("bs"),
});

export type AdminFacultyBody = z.infer<typeof adminFacultyBodySchema>;

export const adminProgramBodySchema = z.object({
	facultySlug: slugSchema,
	universitySlug: slugSchema,
	slug: slugSchema,
	level: z.enum(["bachelor", "master", "doctorate", "integrated"]),
	durationSemesters: z.number().int().min(1).max(14).nullable(),
	ects: z.number().int().min(1).nullable(),
	hasEntranceExam: z.boolean().nullable(),
	teachingLanguage: z.enum(["bs", "en"]),
	status: z.enum(["draft", "published", "archived"]).default("draft"),
	name: z.string().min(1),
	content: z.string().min(1).max(1000),
	locale: localeSchema.default("bs"),
});

export type AdminProgramBody = z.infer<typeof adminProgramBodySchema>;

export const adminGrantBodySchema = z.object({
	email: z.string().email(),
	role: z.literal("admin"),
});

export type AdminGrantBody = z.infer<typeof adminGrantBodySchema>;

export const adminListQuerySchema = pageParamsSchema.extend({
	search: z.string().min(1).max(120).optional(),
});

export type AdminListQuery = z.infer<typeof adminListQuerySchema>;

export const adminEntityIdParamsSchema = z.object({ id: uuidSchema });
export type AdminEntityIdParams = z.infer<typeof adminEntityIdParamsSchema>;
