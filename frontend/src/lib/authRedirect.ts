const AUTH_REDIRECT_ORIGIN = "https://kudadalje.invalid";
const MAX_REDIRECT_LENGTH = 2048;
const AUTH_LOOP_PATHS = new Set([
	"/login",
	"/signup",
	"/signup/verification",
	"/settings/account/verify-email",
]);

function hasControlChar(value: string): boolean {
	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i);
		if (code <= 0x1f || code === 0x7f) return true;
	}
	return false;
}

/**
 * Validates that a login redirect target is a safe, same-origin relative path
 * and does not point back to an authentication flow route.
 */
export function sanitizeRedirect(value: unknown): string | undefined {
	if (typeof value !== "string") return undefined;
	const trimmed = value.trim();
	if (
		!trimmed ||
		trimmed.length > MAX_REDIRECT_LENGTH ||
		!trimmed.startsWith("/") ||
		trimmed.startsWith("//") ||
		trimmed.includes("\\") ||
		hasControlChar(trimmed)
	)
		return undefined;

	let url: URL;
	try {
		url = new URL(trimmed, AUTH_REDIRECT_ORIGIN);
	} catch {
		return undefined;
	}
	if (url.origin !== AUTH_REDIRECT_ORIGIN || url.pathname.startsWith("//"))
		return undefined;

	try {
		const decodedPath = decodeURIComponent(url.pathname);
		if (decodedPath.startsWith("//") || decodedPath.includes("\\"))
			return undefined;
	} catch {
		return undefined;
	}

	const barePath =
		url.pathname.replace(/^\/en(?=\/|$)/, "").replace(/\/+$/, "") || "/";
	if (AUTH_LOOP_PATHS.has(barePath)) return undefined;

	return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Builds a sanitized internal redirect URL from the current router location,
 * optionally overriding query parameters or the hash fragment.
 */
export function buildLoginRedirect(
	location: { pathname: string; searchStr?: string; hash?: string },
	overrides?: {
		search?: Record<string, string | undefined>;
		hash?: string;
	},
): string | undefined {
	const rawSearch = location.searchStr ?? "";
	const params = new URLSearchParams(
		rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch,
	);
	if (overrides?.search) {
		for (const [key, value] of Object.entries(overrides.search)) {
			if (value === undefined) params.delete(key);
			else params.set(key, value);
		}
	}
	const search = params.toString();
	const rawHash =
		overrides?.hash !== undefined ? overrides.hash : (location.hash ?? "");
	const hash = rawHash
		? rawHash.startsWith("#")
			? rawHash
			: `#${rawHash}`
		: "";
	return sanitizeRedirect(
		`${location.pathname}${search ? `?${search}` : ""}${hash}`,
	);
}

/** TanStack Router `validateSearch` helper for auth routes carrying `redirect`. */
export function validateLoginSearch(search: Record<string, unknown>): {
	redirect?: string;
} {
	const redirect = sanitizeRedirect(search.redirect);
	return redirect ? { redirect } : {};
}
