import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
	useLocation,
	useParams,
} from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import NotFound from "../components/NotFound.tsx";
import { getLocalePreference, setLocalePreference } from "../lib/api";
import { AuthProvider } from "../lib/auth";
import "../styles/global.css";
import { DemoSessionProvider } from "../lib/demoSession.tsx";
import { defaultLocale, getTranslations } from "../lib/locale.ts";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		component: Root,
		shellComponent: RootDocument,
		notFoundComponent: NotFound,
		// The root match stays mounted when only the child locale changes.
		shouldReload: true,
		loader: {
			staleReloadMode: "blocking",
			handler: async ({ location }) => {
				const locale =
					location.pathname.split("/")[1] === "en" ? "en" : defaultLocale;
				return { locale, t: await getTranslations(locale, ["common"]) };
			},
		},
		head: () => ({
			meta: [{ title: "KudaDalje.info" }],
			links: [
				{
					rel: "icon",
					type: "image/png",
					sizes: "32x32",
					href: "/favicon-32.png",
				},
				{
					rel: "icon",
					type: "image/svg+xml",
					sizes: "any",
					href: "/favicon.svg",
				},
			],
		}),
	},
);

function Root() {
	const { queryClient } = Route.useRouteContext();
	return (
		<QueryClientProvider client={queryClient}>
			<AuthProvider>
				<DemoSessionProvider>
					<LocaleCookieSync />
					<Outlet />
				</DemoSessionProvider>
			</AuthProvider>
		</QueryClientProvider>
	);
}

function LocaleCookieSync() {
	const pathname = useLocation({ select: (location) => location.pathname });
	const search = useLocation({ select: (location) => location.searchStr });
	const hash = useLocation({ select: (location) => location.hash });

	useEffect(() => {
		let active = true;
		const routeLocale = /^\/en(?:\/|$)/.test(pathname) ? "en" : "bs";
		void getLocalePreference()
			.then(({ locale: savedLocale }) => {
				if (!active) return;
				if (routeLocale === "bs" && savedLocale === "en") {
					const destination = `${pathname === "/" ? "/en" : `/en${pathname}`}${search}${hash}`;
					window.location.replace(destination);
					return;
				}
				if (savedLocale !== routeLocale)
					void setLocalePreference(routeLocale).catch(() => undefined);
			})
			.catch(() => undefined);
		return () => {
			active = false;
		};
	}, [hash, pathname, search]);

	return null;
}

function RootDocument({ children }: { children: ReactNode }) {
	const { locale } = useParams({ strict: false });
	return (
		<html lang={locale === "en" ? "en" : "bs"}>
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
