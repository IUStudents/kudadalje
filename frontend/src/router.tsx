import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";

import { captureInitialIndex } from "./lib/navigationHistory";
import { routeTree } from "./routeTree.gen";

const queryClient = new QueryClient();

export const router = createRouter({
	routeTree,
	context: { queryClient },
	defaultPreload: "intent",
	scrollRestoration: true,
});

// Capture the load-time history index before any code-split route chunk is
// evaluated. Client only: `window.history` does not exist during SSR, and
// `router.state` cannot be read at module scope (stores not built yet).
captureInitialIndex();

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}

export function getRouter() {
	return router;
}
