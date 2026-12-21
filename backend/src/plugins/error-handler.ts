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
			if (error.statusCode === 500) {
				request.log.error({ code: error.code }, "internal application error");
			}
			const details =
				error.details && typeof error.details === "object"
					? (error.details as Record<string, unknown>)
					: undefined;
			const code =
				typeof details?.code === "string" ? details.code : error.code;
			const safeDetail =
				error.statusCode === 500
					? "An unexpected error occurred."
					: error.message;
			const problem = {
				type: `https://http.api.kudadalje.info/errors/${code}`,
				title: code.replaceAll("_", " "),
				status: error.statusCode,
				code,
				...(typeof details?.field === "string" ? { field: details.field } : {}),
				detail: safeDetail,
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
				detail: "Request validation failed.",
				instance: request.url,
			};
			return reply.code(400).type("application/problem+json").send(problem);
		}

		request.log.error(
			{ name: error instanceof Error ? error.name : "UnknownError" },
			"unhandled error",
		);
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
