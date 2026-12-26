import type { Locale } from "./locale";

export const LOCALE_COOKIE_NAME = "kd_locale";

const LOCALE_COOKIE_MAX_AGE_S = 31_536_000;
const UNPREFIXED_UNIVERSITY_PATH = /^\/universities(?:\/[^/]+)?\/?$/;
const ANY_UNIVERSITY_PATH = /^\/(?:en\/)?universities(?:\/[^/]+)?\/?$/;

export function parseLocaleCookieHeader(
	cookieHeader: string | null | undefined,
): Locale | null {
	if (!cookieHeader) return null;
	const prefix = `${LOCALE_COOKIE_NAME}=`;
	const cookie = cookieHeader
		.split(";")
		.map((part) => part.trim())
		.find((entry) => entry.startsWith(prefix));
	const value = cookie?.slice(prefix.length);
	return value === "bs" || value === "en" ? value : null;
}

export function isUnprefixedUniversityPath(pathname: string): boolean {
	return UNPREFIXED_UNIVERSITY_PATH.test(pathname);
}

export function isUniversityRoutePath(pathname: string): boolean {
	return ANY_UNIVERSITY_PATH.test(pathname);
}

export function englishUniversityRedirectLocation(
	pathname: string,
	search = "",
): string {
	return `/en${pathname}${search}`;
}

export function readLocaleCookie(): Locale | null {
	if (typeof document === "undefined") return null;
	return parseLocaleCookieHeader(document.cookie);
}

export function writeLocaleCookie(locale: Locale): void {
	if (typeof document === "undefined") return;
	const secure = window.location.protocol === "https:" ? "; Secure" : "";
	// biome-ignore lint/suspicious/noDocumentCookie: locale preference is intentionally browser-managed
	document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; Max-Age=${LOCALE_COOKIE_MAX_AGE_S}; Path=/; SameSite=Lax${secure}`;
}
