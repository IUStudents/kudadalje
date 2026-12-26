import type { FastifyReply, FastifyRequest } from "fastify";

export const PUBLIC_CATALOG_CACHE_CONTROL =
	"public, max-age=60, s-maxage=2592000";
export const PUBLIC_FORUM_CACHE_CONTROL =
	"public, max-age=15, s-maxage=2592000";
export const PRIVATE_NO_STORE_CACHE_CONTROL = "private, no-store";

const PUBLIC_CACHE_ROUTE_URLS = new Set([
	"/api/catalog/university-directory",
	"/api/catalog/universities/:slug",
	"/api/forum/public/universities/:slug/questions",
	"/api/forum/public/questions/:id/replies",
]);

/** True when a route is one of the four canonical public cacheable GET/HEAD shapes. */
export function isPublicCacheRoute(method: string, routeUrl?: string): boolean {
	return (
		(method === "GET" || method === "HEAD") &&
		typeof routeUrl === "string" &&
		PUBLIC_CACHE_ROUTE_URLS.has(routeUrl)
	);
}

/** Never share errors, legacy variants, or responses that set cookies. */
export async function catalogCacheHeaders(
	request: FastifyRequest,
	reply: FastifyReply,
) {
	const rawQuery = request.raw.url?.split("?", 2)[1];
	const canonical = rawQuery === "locale=bs" || rawQuery === "locale=en";
	const isReadMethod = request.method === "GET" || request.method === "HEAD";
	const cacheable =
		isReadMethod &&
		request.server.env.PUBLIC_CATALOG_CACHE_ENABLED === "true" &&
		canonical &&
		reply.statusCode === 200 &&
		!reply.hasHeader("set-cookie");
	reply.header(
		"Cache-Control",
		cacheable ? PUBLIC_CATALOG_CACHE_CONTROL : PRIVATE_NO_STORE_CACHE_CONTROL,
	);
}

/** Never share forum errors, query variants, or responses that set cookies. */
export async function forumCacheHeaders(
	request: FastifyRequest,
	reply: FastifyReply,
) {
	const hasQuery = request.raw.url?.includes("?") ?? false;
	const isReadMethod = request.method === "GET" || request.method === "HEAD";
	const cacheable =
		isReadMethod &&
		request.server.env.PUBLIC_FORUM_CACHE_ENABLED === "true" &&
		!hasQuery &&
		reply.statusCode === 200 &&
		!reply.hasHeader("set-cookie");
	reply.header(
		"Cache-Control",
		cacheable ? PUBLIC_FORUM_CACHE_CONTROL : PRIVATE_NO_STORE_CACHE_CONTROL,
	);
}
