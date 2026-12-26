import {
	createServerEntry,
	createStartHandler,
	defaultStreamHandler,
} from "@tanstack/react-start/server";
import {
	englishUniversityRedirectLocation,
	isUniversityRoutePath,
	isUnprefixedUniversityPath,
	parseLocaleCookieHeader,
} from "./lib/localeCookie";

/**
 * Start's server entry. Picked up automatically by the Vite plugin, so it
 * replaces the Fastify static server this project used before the migration.
 */
const startFetch = createStartHandler(defaultStreamHandler);

/** Serves the health probe used by the container healthcheck in docker-compose. */
const HEALTH_PATH = "/health";

export default createServerEntry({
	async fetch(request, ...rest) {
		const url = new URL(request.url);
		if (url.pathname === HEALTH_PATH) {
			return Response.json({ status: "ok" });
		}

		// Redirect unprefixed university visits with an English cookie before SSR
		// so the first response never renders or fetches Bosnian data.
		if (
			(request.method === "GET" || request.method === "HEAD") &&
			isUnprefixedUniversityPath(url.pathname) &&
			parseLocaleCookieHeader(request.headers.get("cookie")) === "en"
		) {
			return new Response(null, {
				status: 307,
				headers: {
					Location: englishUniversityRedirectLocation(url.pathname, url.search),
					"Cache-Control": "private, no-store",
				},
			});
		}

		const response = await startFetch(request, ...rest);
		if (!isUniversityRoutePath(url.pathname)) {
			return response;
		}

		const headers = new Headers(response.headers);
		headers.set("Cache-Control", "private, no-store");
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers,
		});
	},
});
