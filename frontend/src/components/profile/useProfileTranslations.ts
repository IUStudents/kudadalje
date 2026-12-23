import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";

const localeRoute = getRouteApi("/{-$locale}");

export function useProfileTranslations() {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active) console.error("Failed to load profile translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	return {
		locale,
		t: loaded?.locale === locale ? loaded.t.profile : undefined,
	};
}
