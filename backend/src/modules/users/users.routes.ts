import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
	profileSchema,
	updateProfileBodySchema,
} from "../../contracts/users.js";
import { UnauthorizedError } from "../../lib/errors.js";
import { UsersRepository } from "./users.repository.js";
import { UsersService } from "./users.service.js";

export const usersRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	typed.get(
		"/users/me",
		{
			schema: {
				response: {
					200: z.object({
						profile: profileSchema,
						savedQuiz: z.object({
							quizResults: z.array(
								z.object({
									id: z.string(),
									createdAt: z.string(),
									hollandCode: z.string(),
									quizVersion: z.number().int(),
								}),
							),
						}),
					}),
				},
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const session = req.session;
			if (!session) throw new UnauthorizedError();
			const svc = new UsersService(new UsersRepository(req.server.prisma));
			return svc.getMe(session.userId);
		},
	);

	typed.patch(
		"/users/me",
		{
			schema: {
				body: updateProfileBodySchema,
				response: { 200: profileSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const session = req.session;
			if (!session) throw new UnauthorizedError();
			const svc = new UsersService(new UsersRepository(req.server.prisma));
			return svc.updateMe(session.userId, req.body);
		},
	);
};
