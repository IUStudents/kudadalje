import helmet from "@fastify/helmet";
import fp from "fastify-plugin";

export const helmetPlugin = fp(async (app) => {
	await app.register(helmet, {
		contentSecurityPolicy: app.env.NODE_ENV === "production",
		crossOriginResourcePolicy: { policy: "cross-origin" },
	});
});
