import { z } from "zod";

export const surveyBodySchema = z.object({
	surveyAuthor: z.string().max(32).optional(),
	rating: z.number().int().min(1).max(5),
	surveyComment: z.string().max(2000),
});

export type SurveyBody = z.infer<typeof surveyBodySchema>;

export const surveyResponseSchema = z.object({
	id: z.string().uuid(),
	submittedOn: z.string().datetime(),
});

export type SurveyResponseDto = z.infer<typeof surveyResponseSchema>;
