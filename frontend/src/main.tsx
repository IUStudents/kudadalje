import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { defaultLocale } from "./lib/i18n";
import { isInitialPageLoad } from "./lib/navigationHistory";
import { routeTree } from "./routeTree.gen";
import "./styles/global.css";

// Captures the initial history index before any code-split route chunk loads.
isInitialPageLoad();

const queryClient = new QueryClient();

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}

const root = document.getElementById("root");
if (root === null) {
	throw new Error("Missing #root element in index.html");
}

document.documentElement.lang = defaultLocale;

createRoot(root).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	</StrictMode>,
);
