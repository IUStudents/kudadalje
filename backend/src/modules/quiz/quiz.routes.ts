import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
	quizRecommendationsBodySchema,
	quizRecommendationsSchema,
} from "../../contracts/quiz.js";
import { QuizRepository } from "./quiz.repository.js";
import { QuizService } from "./quiz.service.js";

export const quizRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	// POST keeps quiz scores out of URLs and access logs. Nothing is stored.
	typed.post(
		"/recommendations",
		{
			schema: {
				body: quizRecommendationsBodySchema,
				response: { 200: quizRecommendationsSchema },
			},
		},
		async (req) => {
			const svc = new QuizService(new QuizRepository(req.server.prisma));
			return svc.recommend(req.body);
		},
	);
};
