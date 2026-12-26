import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
	quizRecommendationsBodySchema,
	quizRecommendationsSchema,
	quizResultIdParamSchema,
	quizResultQuerySchema,
	quizResultResponseSchema,
	saveQuizResultBodySchema,
	sharedQuizResultSchema,
} from "../../contracts/quiz.js";
import { UnauthorizedError } from "../../lib/errors.js";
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

	// Only authenticated members can persist a result to obtain a shareable link.
	typed.post(
		"/results",
		{
			preHandler: [app.requireAuth],
			schema: {
				body: saveQuizResultBodySchema,
				response: { 201: quizResultResponseSchema },
			},
		},
		async (req, reply) => {
			if (!req.principal) throw new UnauthorizedError();
			const svc = new QuizService(new QuizRepository(req.server.prisma));
			const saved = await svc.saveResult(req.principal.userId, req.body);
			return reply.code(201).send(saved);
		},
	);

	// Public anonymous retrieval by unguessable link ID (expires after 90 days).
	typed.get(
		"/results/:id",
		{
			schema: {
				params: quizResultIdParamSchema,
				querystring: quizResultQuerySchema,
				response: { 200: sharedQuizResultSchema },
			},
		},
		async (req, reply) => {
			reply.header("Cache-Control", "private, no-store");
			const svc = new QuizService(new QuizRepository(req.server.prisma));
			return svc.getSharedResult(req.params.id, req.query.locale);
		},
	);
};
