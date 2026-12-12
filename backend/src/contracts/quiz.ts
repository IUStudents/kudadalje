import { z } from "zod";
import { uuidSchema } from "./common.js";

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
