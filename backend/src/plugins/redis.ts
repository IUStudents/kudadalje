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
		lazyConnect: false,
	});

	redis.on("error", (err) => {
		app.log.error({ err }, "redis error");
	});

	app.decorate("redis", redis);

	app.addHook("onClose", async () => {
		await redis.quit();
	});
});
