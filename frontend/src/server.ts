import {
	createServerEntry,
	createStartHandler,
	defaultStreamHandler,
} from "@tanstack/react-start/server";

/**
 * Start's server entry. Picked up automatically by the Vite plugin, so it
 * replaces the Fastify static server this project used before the migration.
 */
const startFetch = createStartHandler(defaultStreamHandler);

/** Serves the health probe used by the container healthcheck in docker-compose. */
const HEALTH_PATH = "/health";

export default createServerEntry({
	fetch(request, ...rest) {
		if (new URL(request.url).pathname === HEALTH_PATH) {
			return Response.json({ status: "ok" });
		}
		return startFetch(request, ...rest);
	},
});
