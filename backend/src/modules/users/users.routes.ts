import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
	profileSchema,
	updateProfileBodySchema,
	userMeResponseSchema,
} from "../../contracts/users.js";
import { UnauthorizedError } from "../../lib/errors.js";
import { UsersRepository } from "./users.repository.js";
import { UsersService } from "./users.service.js";

export const usersRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	typed.get(
		"/me",
		{
			schema: {
				response: { 200: userMeResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = req.principal;
			if (!principal) throw new UnauthorizedError();
			const svc = new UsersService(new UsersRepository(req.server.prisma));
			return svc.getMe(principal.userId);
		},
	);

	typed.patch(
		"/me",
		{
			schema: {
				body: updateProfileBodySchema,
				response: { 200: profileSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = req.principal;
			if (!principal) throw new UnauthorizedError();
			const svc = new UsersService(new UsersRepository(req.server.prisma));
			return svc.updateMe(principal.userId, req.body);
		},
	);
};
