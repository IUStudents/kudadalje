import {
	createFileRoute,
	notFound,
	Outlet,
	redirect,
} from "@tanstack/react-router";
import { CookiePreferences } from "../../components/cookies/CookiePreferences.tsx";
import { defaultLocale, getTranslations, type Locale } from "../../lib/locale";
import {
	englishUniversityRedirectLocation,
	isUnprefixedUniversityPath,
	readLocaleCookie,
} from "../../lib/localeCookie";

export const Route = createFileRoute("/{-$locale}")({
	beforeLoad: ({ params, location }) => {
		if (params.locale !== undefined && params.locale !== "en") {
			throw notFound();
		}
		if (
			typeof window !== "undefined" &&
			params.locale === undefined &&
			isUnprefixedUniversityPath(location.pathname) &&
			readLocaleCookie() === "en"
		) {
			const hash = location.hash
				? location.hash.startsWith("#")
					? location.hash
					: `#${location.hash}`
				: "";
			throw redirect({
				href: `${englishUniversityRedirectLocation(location.pathname, location.searchStr)}${hash}`,
				replace: true,
			});
		}
		const locale: Locale = params.locale === "en" ? "en" : defaultLocale;
		return { locale };
	},
	loader: async ({ context }) => ({
		t: await getTranslations(context.locale, ["common"]),
	}),
	component: () => (
		<CookiePreferences>
			<Outlet />
		</CookiePreferences>
	),
});
