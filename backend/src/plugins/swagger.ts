import swagger from "@fastify/swagger";
import fp from "fastify-plugin";
import {
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider,
} from "fastify-type-provider-zod";

export const swaggerPlugin = fp(async (app) => {
	app.setValidatorCompiler(validatorCompiler);
	app.setSerializerCompiler(serializerCompiler);

	await app.register(swagger, {
		openapi: {
			info: {
				title: "KudaDalje.info API",
				version: "0.1.0",
				description: "Fastify API for the KudaDalje.info university catalog.",
			},
			servers: [{ url: "/api/v1" }],
		},
	});
});

export type ApiApp = import("fastify").FastifyInstance<
	import("http").Server,
	import("http").IncomingMessage,
	import("http").ServerResponse,
	import("fastify").FastifyBaseLogger,
	ZodTypeProvider
>;
