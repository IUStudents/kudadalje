import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";

import { captureInitialIndex } from "./lib/navigationHistory";
import { routeTree } from "./routeTree.gen";

// Record the initial client history index before loading any route chunks.
captureInitialIndex();

// Each SSR request needs its own route matches, locale and query cache.
export function getRouter() {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		defaultPreload: "intent",
		scrollRestoration: true,
	});
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
