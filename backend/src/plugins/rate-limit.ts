import rateLimit from "@fastify/rate-limit";
import fp from "fastify-plugin";
import { RATE_LIMIT } from "../config/constants.js";

export const rateLimitPlugin = fp(async (app) => {
	await app.register(rateLimit, {
		max: RATE_LIMIT.MAX,
		timeWindow: RATE_LIMIT.WINDOW_MS,
	});
});
