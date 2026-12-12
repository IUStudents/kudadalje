import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
	createQuestionBodySchema,
	createReplyBodySchema,
	moderationActionSchema,
	questionIdParamsSchema,
	questionSchema,
	questionsQuerySchema,
	replySchema,
	reportBodySchema,
	universitySlugParamsSchema,
	voteBodySchema,
} from "../../contracts/forum.js";
import { UnauthorizedError } from "../../lib/errors.js";
import type { Role } from "../../lib/permissions.js";
import { ForumRepository } from "./forum.repository.js";
import { ForumService } from "./forum.service.js";

function actorOf(req: { session: { userId: string } | null; userRole?: Role }) {
	if (!req.session) throw new UnauthorizedError();
	return { userId: req.session.userId, role: req.userRole ?? ("user" as Role) };
}

export const forumRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();
	const paginatedQuestions = z.object({
		items: z.array(questionSchema),
		page: z.number().int(),
		pageSize: z.number().int(),
		total: z.number().int(),
	});

	typed.get(
		"/universities/:slug/questions",
		{
			schema: {
				params: universitySlugParamsSchema,
				querystring: questionsQuerySchema,
				response: { 200: paginatedQuestions },
			},
		},
		async (req) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			return svc.listQuestions(req.params.slug, req.query);
		},
	);

	typed.post(
		"/universities/:slug/questions",
		{
			schema: {
				params: universitySlugParamsSchema,
				body: createQuestionBodySchema,
				response: { 201: questionSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			const question = await svc.createQuestion(
				req.params.slug,
				actorOf(req),
				req.body,
			);
			return reply.code(201).send(question);
		},
	);

	typed.get(
		"/questions/:id/replies",
		{
			schema: {
				params: questionIdParamsSchema,
				response: { 200: z.array(replySchema) },
			},
		},
		async (req) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			return svc.listReplies(req.params.id);
		},
	);

	typed.post(
		"/questions/:id/replies",
		{
			schema: {
				params: questionIdParamsSchema,
				body: createReplyBodySchema,
				response: { 201: replySchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			const created = await svc.createReply(
				req.params.id,
				actorOf(req),
				req.body,
			);
			return reply.code(201).send(created);
		},
	);

	typed.post(
		"/questions/:id/votes",
		{
			schema: { params: questionIdParamsSchema, body: voteBodySchema },
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			await svc.voteQuestion(actorOf(req), req.params.id, req.body.voteValue);
			return reply.code(204).send();
		},
	);

	typed.post(
		"/replies/:id/votes",
		{
			schema: { params: questionIdParamsSchema, body: voteBodySchema },
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			await svc.voteReply(actorOf(req), req.params.id, req.body.voteValue);
			return reply.code(204).send();
		},
	);

	typed.post(
		"/questions/:id/reports",
		{
			schema: { params: questionIdParamsSchema, body: reportBodySchema },
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			await svc.reportQuestion(
				req.session?.userId ?? null,
				req.params.id,
				req.body.reason,
				req.body.details,
			);
			return reply.code(201).send();
		},
	);

	typed.post(
		"/replies/:id/reports",
		{
			schema: { params: questionIdParamsSchema, body: reportBodySchema },
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			await svc.reportReply(
				req.session?.userId ?? null,
				req.params.id,
				req.body.reason,
				req.body.details,
			);
			return reply.code(201).send();
		},
	);

	typed.post(
		"/questions/:id/moderation",
		{
			schema: { params: questionIdParamsSchema, body: moderationActionSchema },
			preHandler: [app.requireRole(["moderator", "admin"])],
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			await svc.moderate(
				actorOf(req),
				{ questionId: req.params.id },
				req.body.action,
				req.body.reason,
			);
			return reply.code(204).send();
		},
	);

	typed.post(
		"/replies/:id/moderation",
		{
			schema: { params: questionIdParamsSchema, body: moderationActionSchema },
			preHandler: [app.requireRole(["moderator", "admin"])],
		},
		async (req, reply) => {
			const svc = new ForumService(new ForumRepository(req.server.prisma));
			await svc.moderate(
				actorOf(req),
				{ replyId: req.params.id },
				req.body.action,
				req.body.reason,
			);
			return reply.code(204).send();
		},
	);
};
