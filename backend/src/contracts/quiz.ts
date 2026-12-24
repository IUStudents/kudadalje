import { z } from "zod";
import { localeSchema, slugSchema, uuidSchema } from "./common.js";

const scoreSchema = z.number().int().min(0).max(100);

export const quizSubjectSchema = z.enum([
	"math",
	"physics",
	"chemistry",
	"biology",
	"informatics",
	"languages",
	"history",
	"art",
	"economics",
]);

export type QuizSubject = z.infer<typeof quizSubjectSchema>;

export const quizRecommendationsBodySchema = z.object({
	locale: localeSchema,
	scores: z.object({
		r: scoreSchema,
		i: scoreSchema,
		a: scoreSchema,
		s: scoreSchema,
		e: scoreSchema,
		c: scoreSchema,
	}),
	preferences: z.object({
		subjects: z.array(quizSubjectSchema).max(9),
		institutionType: z.enum(["public", "private", "any"]),
		language: z.enum(["bs", "en", "any"]),
		budget: z.number().int().min(0).max(1_000_000),
	}),
});

export type QuizRecommendationsBody = z.infer<
	typeof quizRecommendationsBodySchema
>;

export const recommendedProgramSchema = z.object({
	slug: slugSchema,
	name: z.string(),
	facultySlug: slugSchema,
	facultyName: z.string(),
	universitySlug: slugSchema,
	universityCode: z.string(),
	universityName: z.string(),
	teachingLanguage: z.enum(["bs", "en"]),
	/** Yearly full-time tuition; null when unknown. */
	tuitionBam: z.number().nullable(),
	hasBudgetPlaces: z.boolean(),
	/** Preferences this program does not meet. */
	misses: z.array(z.enum(["institutionType", "language", "budget"])),
});

export type RecommendedProgram = z.infer<typeof recommendedProgramSchema>;

export const recommendedOccupationSchema = z.object({
	slug: slugSchema,
	name: z.string(),
	percent: z.number().int().min(0).max(99),
	/** Type that contributes most to the match. */
	strongestType: z.enum(["R", "I", "A", "S", "E", "C"]),
	matchedSubjects: z.array(quizSubjectSchema),
	programs: z.array(recommendedProgramSchema),
});

export type RecommendedOccupation = z.infer<typeof recommendedOccupationSchema>;

export const quizRecommendationsSchema = z.object({
	occupations: z.array(recommendedOccupationSchema),
});

export type QuizRecommendations = z.infer<typeof quizRecommendationsSchema>;

export const saveQuizResultBodySchema = z.object({
	userId: uuidSchema.optional(),
	r: z.number().int().min(0).max(100),
	i: z.number().int().min(0).max(100),
	a: z.number().int().min(0).max(100),
	s: z.number().int().min(0).max(100),
	e: z.number().int().min(0).max(100),
	c: z.number().int().min(0).max(100),
	hollandCode: z.string().regex(/^[RIASEC]{3}$/),
	subjects: z.array(z.string()).default([]),
	institutionType: z.enum(["public", "private", "any"]),
	language: z.enum(["bs", "en", "any"]),
	budget: z.number().int().min(0),
	quizVersion: z.number().int().min(1),
});

export type SaveQuizResultBody = z.infer<typeof saveQuizResultBodySchema>;

export const quizResultResponseSchema = z.object({
	id: z.string(),
	createdAt: z.string().datetime(),
	expiresAt: z.string().datetime().nullable(),
});

export type QuizResultResponse = z.infer<typeof quizResultResponseSchema>;
