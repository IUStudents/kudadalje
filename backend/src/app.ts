import Fastify from "fastify";
import { loadEnv } from "./config/env.js";
import { SLUG_MAX_LENGTH } from "./contracts/common.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { catalogRoutes } from "./modules/catalog/catalog.routes.js";
import { compareRoutes } from "./modules/compare/compare.routes.js";
import { forumRoutes } from "./modules/forum/forum.routes.js";
import { quizRoutes } from "./modules/quiz/quiz.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { authGuardsPlugin } from "./plugins/auth-guards.js";
import { corsPlugin } from "./plugins/cors.js";
import { errorHandlerPlugin } from "./plugins/error-handler.js";
import { helmetPlugin } from "./plugins/helmet.js";
import { prismaPlugin } from "./plugins/prisma.js";
import { rateLimitPlugin } from "./plugins/rate-limit.js";
import { redisPlugin } from "./plugins/redis.js";
import { sessionPlugin } from "./plugins/session.js";
import { swaggerPlugin } from "./plugins/swagger.js";

/** Construct the API without opening a listener (also used by injection tests). */
export async function buildApp(source: NodeJS.ProcessEnv = process.env) {
	const env = loadEnv(source);
	const app = Fastify({
		// The router's default of 100 rejects the longest program slugs.
		routerOptions: { maxParamLength: SLUG_MAX_LENGTH },
		logger:
			env.NODE_ENV === "test"
				? false
				: {
						level: env.LOG_LEVEL,
						redact: [
							"req.headers.cookie",
							"req.headers.authorization",
							"res.headers.set-cookie",
						],
					},
	});
	app.decorate("env", env);

	try {
		await app.register(errorHandlerPlugin);
		await app.register(corsPlugin);
		await app.register(helmetPlugin);
		await app.register(swaggerPlugin);
		await app.register(prismaPlugin);
		await app.register(redisPlugin);
		await app.register(rateLimitPlugin);
		await app.register(sessionPlugin);
		await app.register(authGuardsPlugin);

		app.get(
			"/health",
			{ config: { rateLimit: false } },
			async (request, reply) => {
				try {
					await Promise.all([app.prisma.$queryRaw`SELECT 1`, app.redis.ping()]);
					return { status: "ok" };
				} catch (err) {
					request.log.error({ err }, "readiness check failed");
					return reply.code(503).send({ status: "unavailable" });
				}
			},
		);

		await app.register(authRoutes, { prefix: "/api/auth" });
		await app.register(catalogRoutes, { prefix: "/api/catalog" });
		await app.register(compareRoutes, { prefix: "/api/compare" });
		await app.register(forumRoutes, { prefix: "/api/forum" });
		await app.register(quizRoutes, { prefix: "/api/quiz" });
		await app.register(usersRoutes, { prefix: "/api/users" });

		await app.ready();
		return app;
	} catch (error) {
		await app.close();
		throw error;
	}
}
