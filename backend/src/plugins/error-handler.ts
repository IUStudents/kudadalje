import fp from "fastify-plugin";
import { problemDetailsSchema } from "../contracts/common.js";
import { isAppError } from "../lib/errors.js";

/**
 * Maps errors to RFC 7807 problem+json.
 * AppError -> its status/code; Zod validation errors -> 400; everything else -> 500.
 */
export const errorHandlerPlugin = fp(async (app) => {
	app.setErrorHandler((error, request, reply) => {
		if (isAppError(error)) {
			const problem = {
				type: `https://http.api.kudadalje.info/errors/${error.code}`,
				title: error.code.replaceAll("_", " "),
				status: error.statusCode,
				code: error.code,
				detail: error.message,
				instance: request.url,
			};
			return reply
				.code(error.statusCode)
				.type("application/problem+json")
				.send(problem);
		}

		// Zod / fastify-type-provider-zod validation errors.
		if (
			error instanceof Error &&
			(error.name === "ZodError" || "validation" in error)
		) {
			const problem = {
				type: "https://http.api.kudadalje.info/errors/validation_failed",
				title: "validation failed",
				status: 400,
				code: "validation_failed",
				detail: error.message,
				instance: request.url,
			};
			return reply.code(400).type("application/problem+json").send(problem);
		}

		request.log.error({ err: error }, "unhandled error");
		const problem = {
			type: "https://http.api.kudadalje.info/errors/internal_error",
			title: "internal server error",
			status: 500,
			code: "internal_error",
			detail: "An unexpected error occurred.",
			instance: request.url,
		};
		return reply.code(500).type("application/problem+json").send(problem);
	});
});

export { problemDetailsSchema };
