import Fastify from "fastify";
import { loadEnv } from "./config/env.js";
import { SLUG_MAX_LENGTH } from "./contracts/common.js";
import {
	type CachePurgeProvider,
	CloudflareCachePurgeProvider,
} from "./lib/cloudflare-purge.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { catalogRoutes } from "./modules/catalog/catalog.routes.js";
import { compareRoutes } from "./modules/compare/compare.routes.js";
import {
	ForumCachePurgeCoordinator,
	type PurgeAlert,
} from "./modules/forum/forum.purge-outbox.js";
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

export interface BuildAppOptions {
	catalogPurge?: {
		provider?: CachePurgeProvider;
		deliveryEnabled?: boolean;
	};
	forumPurge?: {
		provider?: CachePurgeProvider;
		deliveryEnabled?: boolean;
		startWorker?: boolean;
		leaseSeconds?: number;
		maxAttempts?: number;
		baseBackoffMs?: number;
		maxBackoffMs?: number;
		immediateTimeoutMs?: number;
		pollIntervalMs?: number;
		batchSize?: number;
		backlogAlertThreshold?: number;
		backlogAgeAlertMs?: number;
		onAlert?: (alert: PurgeAlert) => void;
	};
}

/** Construct the API without opening a listener (also used by injection tests). */
export async function buildApp(
	source: NodeJS.ProcessEnv = process.env,
	options: BuildAppOptions = {},
) {
	const env = loadEnv(source);
	const app = Fastify({
		// Trust only loopback (host Caddy) and RFC 1918 / Docker bridge proxies so
		// rate limiting resolves the real client IP without trusting spoofing.
		trustProxy: ["loopback", "uniquelocal"],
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

		const catalogPurgeOpts = options.catalogPurge;
		const catalogDeliveryEnabled =
			(env.PUBLIC_CATALOG_CACHE_ENABLED === "true" ||
				env.PUBLIC_FORUM_CACHE_ENABLED === "true") &&
			(catalogPurgeOpts?.deliveryEnabled ??
				(Boolean(catalogPurgeOpts?.provider) || env.NODE_ENV === "production"));
		const catalogPurgeProvider =
			catalogPurgeOpts?.provider ??
			(catalogDeliveryEnabled
				? new CloudflareCachePurgeProvider({
						publicApiOrigin: env.PUBLIC_API_ORIGIN,
						zoneId: env.CLOUDFLARE_ZONE_ID,
						apiToken: env.CLOUDFLARE_CACHE_PURGE_TOKEN,
					})
				: undefined);
		app.decorate("catalogPurgeProvider", catalogPurgeProvider);

		const forumPurgeOpts = options.forumPurge;
		const enqueueEnabled = env.PUBLIC_FORUM_CACHE_ENABLED === "true";
		// Outbound delivery stays disabled in ordinary test/development unless
		// explicitly injected/enabled; production uses Cloudflare credentials.
		const deliveryEnabled =
			enqueueEnabled &&
			(forumPurgeOpts?.deliveryEnabled ??
				(Boolean(forumPurgeOpts?.provider) || env.NODE_ENV === "production"));
		const purgeProvider =
			forumPurgeOpts?.provider ??
			(deliveryEnabled
				? new CloudflareCachePurgeProvider({
						publicApiOrigin: env.PUBLIC_API_ORIGIN,
						zoneId: env.CLOUDFLARE_ZONE_ID,
						apiToken: env.CLOUDFLARE_CACHE_PURGE_TOKEN,
					})
				: undefined);
		const forumPurge = new ForumCachePurgeCoordinator({
			prisma: app.prisma,
			logger: app.log,
			publicApiOrigin: env.PUBLIC_API_ORIGIN,
			provider: purgeProvider,
			enqueueEnabled,
			deliveryEnabled,
			leaseSeconds: forumPurgeOpts?.leaseSeconds,
			maxAttempts: forumPurgeOpts?.maxAttempts,
			baseBackoffMs: forumPurgeOpts?.baseBackoffMs,
			maxBackoffMs: forumPurgeOpts?.maxBackoffMs,
			immediateTimeoutMs: forumPurgeOpts?.immediateTimeoutMs,
			pollIntervalMs: forumPurgeOpts?.pollIntervalMs,
			batchSize: forumPurgeOpts?.batchSize,
			backlogAlertThreshold: forumPurgeOpts?.backlogAlertThreshold,
			backlogAgeAlertMs: forumPurgeOpts?.backlogAgeAlertMs,
			onAlert: forumPurgeOpts?.onAlert,
		});
		app.decorate("forumPurge", forumPurge);
		app.addHook("onListen", async () => {
			forumPurge.startWorker();
		});
		app.addHook("onClose", async () => {
			await forumPurge.stop();
		});
		if (forumPurgeOpts?.startWorker) {
			forumPurge.startWorker();
		}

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
