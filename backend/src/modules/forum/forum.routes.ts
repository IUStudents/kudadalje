import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
	createQuestionBodySchema,
	createReplyBodySchema,
	deletedReplyResponseSchema,
	discussionStateBodySchema,
	discussionStateResponseSchema,
	editQuestionBodySchema,
	moderationActionSchema,
	publicForumEmptyQuerySchema,
	publicQuestionRepliesResponseSchema,
	publicUniversityQuestionsResponseSchema,
	questionIdParamsSchema,
	questionSchema,
	questionsQuerySchema,
	replyIdParamsSchema,
	replySchema,
	reportBodySchema,
	universitySlugParamsSchema,
	voteBodySchema,
	voteResultSchema,
} from "../../contracts/forum.js";
import { UnauthorizedError } from "../../lib/errors.js";
import {
	forumCacheHeaders,
	PRIVATE_NO_STORE_CACHE_CONTROL,
} from "../../lib/public-cache.js";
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
	// Isolated public content routes: no viewer state, no requireAuth hook,
	// and explicit public/private Cache-Control via forumCacheHeaders.
	await app.register(async (publicApp) => {
		const typed = publicApp.withTypeProvider<ZodTypeProvider>();
		typed.get(
			"/public/universities/:slug/questions",
			{
				onSend: forumCacheHeaders,
				schema: {
					params: universitySlugParamsSchema,
					querystring: publicForumEmptyQuerySchema,
					response: { 200: publicUniversityQuestionsResponseSchema },
				},
			},
			async (req) => {
				const svc = new ForumService(new ForumRepository(req.server.prisma));
				return svc.listPublicQuestions(req.params.slug);
			},
		);

		typed.get(
			"/public/questions/:id/replies",
			{
				onSend: forumCacheHeaders,
				schema: {
					params: questionIdParamsSchema,
					querystring: publicForumEmptyQuerySchema,
					response: { 200: publicQuestionRepliesResponseSchema },
				},
			},
			async (req) => {
				const svc = new ForumService(new ForumRepository(req.server.prisma));
				return svc.listPublicReplies(req.params.id);
			},
		);
	});

	await app.register(async (privateApp) => {
		const typed = privateApp.withTypeProvider<ZodTypeProvider>();
		// Ensure every private forum response (including 400 validation errors
		// before preHandler) always sends private, no-store.
		privateApp.addHook("onSend", async (_req, reply) => {
			reply.header("Cache-Control", PRIVATE_NO_STORE_CACHE_CONTROL);
		});
		// Forum reads include the signed-in member's vote. Guests can still read.
		privateApp.addHook("preHandler", async (req, reply) => {
			if ((req.method === "GET" || req.method === "HEAD") && req.session)
				await privateApp.requireAuth(req, reply);
		});

		typed.post(
			"/universities/:slug/discussion-state",
			{
				schema: {
					params: universitySlugParamsSchema,
					body: discussionStateBodySchema,
					response: { 200: discussionStateResponseSchema },
				},
			},
			async (req, reply) => {
				if (req.session) await privateApp.requireAuth(req, reply);
				const svc = new ForumService(new ForumRepository(req.server.prisma));
				return svc.getDiscussionState(
					req.params.slug,
					req.body,
					req.principal
						? { userId: req.principal.userId, role: req.principal.role }
						: undefined,
				);
			},
		);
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
		const writeService = (req: {
			server: {
				prisma: typeof app.prisma;
				forumPurge?: typeof app.forumPurge;
			};
		}) =>
			new ForumService(
				new ForumRepository(req.server.prisma),
				req.server.forumPurge,
			);
		const pendingHeader = (reply: {
			header: (name: string, value: string) => unknown;
		}) => ({
			onCacheRefreshPending: () => {
				reply.header("X-Cache-Refresh", "pending");
			},
		});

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
			async (req, reply) =>
				writeService(req).manageQuestion(
					req.params.id,
					actorOf(req),
					req.body,
					pendingHeader(reply),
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
			async (req, reply) =>
				writeService(req).manageQuestion(
					req.params.id,
					actorOf(req),
					null,
					pendingHeader(reply),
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
				const question = await writeService(req).createQuestion(
					req.params.slug,
					actorOf(req),
					req.body,
					pendingHeader(reply),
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
				const created = await writeService(req).createReply(
					req.params.id,
					actorOf(req),
					req.body,
					pendingHeader(reply),
				);
				return reply.code(201).send(created);
			},
		);

		typed.delete(
			"/replies/:id",
			{
				schema: {
					params: replyIdParamsSchema,
					response: { 200: deletedReplyResponseSchema },
				},
				preHandler: [app.requireAuth],
			},
			async (req, reply) =>
				writeService(req).deleteReply(
					req.params.id,
					actorOf(req),
					pendingHeader(reply),
				),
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
				schema: {
					params: questionIdParamsSchema,
					body: moderationActionSchema,
				},
				preHandler: [app.requireRole(["moderator", "admin"])],
			},
			async (req, reply) => {
				await writeService(req).moderate(
					actorOf(req),
					{ questionId: req.params.id },
					req.body.action,
					req.body.reason,
					pendingHeader(reply),
				);
				return reply.code(204).send();
			},
		);

		typed.post(
			"/replies/:id/moderation",
			{
				schema: {
					params: questionIdParamsSchema,
					body: moderationActionSchema,
				},
				preHandler: [app.requireRole(["moderator", "admin"])],
			},
			async (req, reply) => {
				await writeService(req).moderate(
					actorOf(req),
					{ replyId: req.params.id },
					req.body.action,
					req.body.reason,
					pendingHeader(reply),
				);
				return reply.code(204).send();
			},
		);
	});
};
