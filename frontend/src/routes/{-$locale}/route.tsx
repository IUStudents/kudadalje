import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { CookiePreferences } from "../../components/cookies/CookiePreferences.tsx";
import { defaultLocale, getTranslations, type Locale } from "../../lib/locale";

export const Route = createFileRoute("/{-$locale}")({
	beforeLoad: ({ params }) => {
		if (params.locale !== undefined && params.locale !== "en") {
			throw notFound();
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
