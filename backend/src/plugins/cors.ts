import cors from "@fastify/cors";
import fp from "fastify-plugin";

export const corsPlugin = fp(async (app) => {
	await app.register(cors, {
		origin: app.env.NODE_ENV !== "production",
		credentials: true,
	});
});
