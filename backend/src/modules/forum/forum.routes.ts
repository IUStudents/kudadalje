import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
	createQuestionBodySchema,
	createReplyBodySchema,
	editQuestionBodySchema,
	moderationActionSchema,
	questionIdParamsSchema,
	questionSchema,
	questionsQuerySchema,
	replySchema,
	reportBodySchema,
	universitySlugParamsSchema,
	voteBodySchema,
	voteResultSchema,
} from "../../contracts/forum.js";
import { UnauthorizedError } from "../../lib/errors.js";
import { ForumRepository } from "./forum.repository.js";
import { ForumService } from "./forum.service.js";

function actorOf(req: {
	principal: {
		userId: string;
		role: import("../../lib/permissions.js").Role;
	} | null;
}) {
	if (!req.principal) throw new UnauthorizedError();
	return { userId: req.principal.userId, role: req.principal.role };
}

export const forumRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();
	// Forum reads include the signed-in member's vote. Guests can still read.
	app.addHook("preHandler", async (req, reply) => {
		reply.header("Cache-Control", "private, no-store");
		if ((req.method === "GET" || req.method === "HEAD") && req.session)
			await app.requireAuth(req, reply);
	});
	typed.get(
		"/questions/:id",
		{
			schema: {
				params: questionIdParamsSchema,
				response: { 200: questionSchema },
			},
		},
		async (req) =>
			new ForumService(new ForumRepository(req.server.prisma)).getQuestion(
				req.params.id,
				req.principal?.userId,
			),
	);
	typed.patch(
		"/questions/:id",
		{
			preHandler: [app.requireAuth],
			schema: {
				params: questionIdParamsSchema,
				body: editQuestionBodySchema,
				response: { 200: questionSchema },
			},
		},
		async (req) =>
			new ForumService(new ForumRepository(req.server.prisma)).manageQuestion(
				req.params.id,
				actorOf(req),
				req.body,
			),
	);
	typed.delete(
		"/questions/:id",
		{
			preHandler: [app.requireAuth],
			schema: {
				params: questionIdParamsSchema,
				response: { 200: questionSchema },
			},
		},
		async (req) =>
			new ForumService(new ForumRepository(req.server.prisma)).manageQuestion(
				req.params.id,
				actorOf(req),
				null,
			),
	);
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
			return svc.listQuestions(
				req.params.slug,
				req.query,
				req.principal?.userId,
			);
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
			return svc.listReplies(req.params.id, req.principal?.userId);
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

	for (const kind of ["questions", "replies"] as const) {
		const path = `/${kind}/:id/votes`;
		const schema = {
			params: questionIdParamsSchema,
			response: { 200: voteResultSchema },
		};
		const service = new ForumService(new ForumRepository(app.prisma));
		typed.post(
			path,
			{
				schema: { ...schema, body: voteBodySchema },
				preHandler: [app.requireAuth],
			},
			async (req) =>
				service.vote(actorOf(req), kind, req.params.id, req.body.voteValue),
		);
		typed.delete(
			path,
			{
				schema,
				preHandler: [app.requireAuth],
			},
			async (req) => service.vote(actorOf(req), kind, req.params.id, null),
		);
	}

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
