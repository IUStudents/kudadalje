import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { compareQuerySchema } from "../../contracts/catalog.js";
import { compareResponseSchema } from "../../contracts/compare.js";
import { CompareRepository } from "./compare.repository.js";
import { CompareService } from "./compare.service.js";

export const compareRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	typed.get(
		"/compare",
		{
			schema: {
				querystring: compareQuerySchema,
				response: { 200: compareResponseSchema },
			},
		},
		async (req) => {
			const svc = new CompareService(new CompareRepository(req.server.prisma));
			const items = await svc.compare(req.query.ids);
			return { items };
		},
	);
};
