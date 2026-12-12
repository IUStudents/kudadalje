import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import NotFound from "../components/NotFound";
import "../styles/global.css";
import { CookiePreferences } from "../components/cookies/CookiePreferences";
import { DemoSessionProvider } from "../lib/demoSession";
import { defaultLocale, getTranslations } from "../lib/i18n.ts";

export const Route = createRootRoute({
	component: Root,
	shellComponent: RootDocument,
	notFoundComponent: NotFound,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).about.title} · KudaDalje.info`,
			},
		],
	}),
});

function Root() {
	return (
		<CookiePreferences>
			<DemoSessionProvider>
				<Outlet />
			</DemoSessionProvider>
		</CookiePreferences>
	);
}

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
				<meta charSet="UTF-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<script
					// Apply the saved theme before first paint to avoid a flash of the wrong palette.
					// biome-ignore lint/security/noDangerouslySetInnerHtml: static inline bootstrap script, no user input
					dangerouslySetInnerHTML={{
						__html: `(() => {
	let stored, prefersDark, theme;
	try {
		stored = localStorage.getItem('kudadalje-theme');
		prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
		theme = stored === 'dark' || stored === 'light'
			? stored
			: prefersDark
				? 'dark'
				: 'light';
		if (theme === 'dark') document.documentElement.classList.add('dark');
	} catch (_e) {
		// Storage unavailable — fall back to the light palette.
	}
})();`,
					}}
				/>
				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link
					rel="preconnect"
					href="https://fonts.gstatic.com"
					crossOrigin="anonymous"
				/>
				<link
					href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&family=Roboto:ital,wght@0,100..900;1,100..900&display=swap"
					rel="stylesheet"
				/>
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
