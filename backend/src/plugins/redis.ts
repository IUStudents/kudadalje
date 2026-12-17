import fp from "fastify-plugin";
import { Redis } from "ioredis";

declare module "fastify" {
	interface FastifyInstance {
		redis: Redis;
	}
}

export const redisPlugin = fp(async (app) => {
	const env = app.env;
	const redis = new Redis(env.REDIS_URL, {
		maxRetriesPerRequest: 3,
		lazyConnect: true,
		connectTimeout: 5_000,
		commandTimeout: 3_000,
	});

	redis.on("error", (err) => {
		app.log.error({ err }, "redis error");
	});

	app.decorate("redis", redis);

	app.addHook("onClose", async () => {
		if (redis.status === "ready") await redis.quit();
		else redis.disconnect();
	});
	await redis.connect();
});
