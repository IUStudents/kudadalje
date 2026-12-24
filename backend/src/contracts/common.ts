import { z } from "zod";

export const uuidSchema = z.string().uuid();

/** Matches the slug length limit in the database. */
export const SLUG_MAX_LENGTH = 120;

export const slugSchema = z
	.string()
	.regex(
		/^[a-z0-9]+(-[a-z0-9]+)*$/,
		"slug must be lowercase alphanumerics separated by single hyphens",
	)
	.max(SLUG_MAX_LENGTH);

export const localeSchema = z.enum(["bs", "en"]);

export const pageParamsSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type PageParams = z.infer<typeof pageParamsSchema>;

/** RFC 7807 problem+json shape used by the error handler. */
export const problemDetailsSchema = z.object({
	type: z.string(),
	title: z.string(),
	status: z.number().int(),
	code: z.string(),
	field: z.string().optional(),
	detail: z.string(),
	instance: z.string().optional(),
});

export type ProblemDetails = z.infer<typeof problemDetailsSchema>;

export const errorResponseSchema = z.object({
	error: z.object({
		code: z.string(),
		message: z.string(),
		details: z.unknown().optional(),
	}),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
