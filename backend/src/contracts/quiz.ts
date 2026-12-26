import { z } from "zod";
import { localeSchema, slugSchema } from "./common.js";

export const QUIZ_VERSION = 1;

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

export const quizScoresSchema = z.object({
	r: scoreSchema,
	i: scoreSchema,
	a: scoreSchema,
	s: scoreSchema,
	e: scoreSchema,
	c: scoreSchema,
});

export type QuizScores = z.infer<typeof quizScoresSchema>;

export const quizPreferencesSchema = z.object({
	subjects: z.array(quizSubjectSchema).max(9),
	institutionType: z.enum(["public", "private", "any"]),
	language: z.enum(["bs", "en", "any"]),
	budget: z.number().int().min(0).max(1_000_000),
});

export type QuizPreferences = z.infer<typeof quizPreferencesSchema>;

export const quizRecommendationsBodySchema = z.object({
	locale: localeSchema,
	scores: quizScoresSchema,
	preferences: quizPreferencesSchema,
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

export const quizResultIdParamSchema = z.object({
	id: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
});

export const quizResultQuerySchema = z.object({
	locale: localeSchema.default("bs"),
});

export const saveQuizResultBodySchema = z.object({
	scores: quizScoresSchema,
	preferences: quizPreferencesSchema,
	quizVersion: z.number().int().min(1).max(32767).default(QUIZ_VERSION),
});

export type SaveQuizResultBody = z.infer<typeof saveQuizResultBodySchema>;

export const quizResultResponseSchema = z.object({
	id: z.string(),
	hollandCode: z.string(),
	createdAt: z.iso.datetime(),
	expiresAt: z.iso.datetime().nullable(),
});

export type QuizResultResponse = z.infer<typeof quizResultResponseSchema>;

export const sharedQuizResultSchema = z.object({
	id: z.string(),
	scores: quizScoresSchema,
	preferences: quizPreferencesSchema,
	hollandCode: z.string(),
	quizVersion: z.number().int(),
	createdAt: z.iso.datetime(),
	expiresAt: z.iso.datetime().nullable(),
	occupations: z.array(recommendedOccupationSchema),
});

export type SharedQuizResult = z.infer<typeof sharedQuizResultSchema>;
