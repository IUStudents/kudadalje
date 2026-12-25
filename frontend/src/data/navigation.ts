import type { Locale } from "../lib/locale.ts";

type NavLabels = Record<keyof typeof NAV_HREFS, string>;

export type NavLink = {
	label: string;
	href: string;
};

const NAV_HREFS = {
	universities: "/universities",
	compare: "/compare",
	quiz: "/quiz",
} as const;

export const MOBILE_NAV_DESTINATIONS = [
	"about",
	"universities",
	"compare",
	"contact",
	"quiz",
] as const;

export type MobileNavDestination = (typeof MOBILE_NAV_DESTINATIONS)[number];

export function localizeHref(href: string, locale: Locale): string {
	return locale === "en" ? `/en${href}` : href;
}

export function getAuthHrefs(locale: Locale) {
	return {
		login: localizeHref("/login", locale),
		signup: localizeHref("/signup", locale),
	};
}

export function getPrimaryNav(locale: Locale, t: NavLabels): NavLink[] {
	return [
		{
			label: t.universities,
			href: localizeHref(NAV_HREFS.universities, locale),
		},
		{ label: t.compare, href: localizeHref(NAV_HREFS.compare, locale) },
		{ label: t.quiz, href: localizeHref(NAV_HREFS.quiz, locale) },
	];
}

export function programLink(
	locale: Locale,
	uni: string,
	faculty: string,
	program: string,
) {
	return {
		to: "/{-$locale}/programs/$uni/$faculty/$program",
		params: {
			locale: locale === "en" ? "en" : undefined,
			uni,
			faculty,
			program,
		},
	} as const;
}
