import type { FastifyReply, FastifyRequest } from "fastify";

/** Never share errors, legacy variants, or responses that set cookies. */
export async function catalogCacheHeaders(
	request: FastifyRequest,
	reply: FastifyReply,
) {
	const rawQuery = request.raw.url?.split("?", 2)[1];
	const canonical = rawQuery === "locale=bs" || rawQuery === "locale=en";
	const cacheable =
		request.server.env.PUBLIC_CATALOG_CACHE_ENABLED === "true" &&
		canonical &&
		reply.statusCode === 200 &&
		!reply.hasHeader("set-cookie");
	reply.header(
		"Cache-Control",
		cacheable ? "public, max-age=60, s-maxage=2592000" : "private, no-store",
	);
}
