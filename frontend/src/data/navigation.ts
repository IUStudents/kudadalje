import type { Locale } from "../lib/i18n";
import { getTranslations } from "../lib/i18n";

export type NavLink = {
	label: string;
	href: string;
};

const NAV_HREFS = {
	universities: "/universities",
	programs: "/programs",
	compare: "/compare",
	quiz: "/quiz",
} as const;

export const authHrefs = {
	login: "/login",
	signup: "/signup",
} as const;

export function getPrimaryNav(locale: Locale = "en"): NavLink[] {
	const t = getTranslations(locale).home.header;
	return [
		{ label: t.universities, href: NAV_HREFS.universities },
		{ label: t.programs, href: NAV_HREFS.programs },
		{ label: t.compare, href: NAV_HREFS.compare },
		{ label: t.quiz, href: NAV_HREFS.quiz },
	];
}

export function getHeaderActions(locale: Locale = "en") {
	const t = getTranslations(locale).home.header;
	return t;
}
