import { z } from "zod";
import { localeSchema } from "./common.js";

export const qaAskBodySchema = z.object({
	question: z.string().min(3).max(500),
	locale: localeSchema.default("bs"),
});

export type QaAskBody = z.infer<typeof qaAskBodySchema>;

export const qaCitationSchema = z.object({
	type: z.enum(["university", "faculty", "program"]),
	slug: z.string(),
	title: z.string(),
});

export type QaCitation = z.infer<typeof qaCitationSchema>;

export const qaAnswerSchema = z.object({
	answer: z.string(),
	citations: z.array(qaCitationSchema),
});

export type QaAnswer = z.infer<typeof qaAnswerSchema>;
