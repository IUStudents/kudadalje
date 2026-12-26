export type UniversityMediaKind = "logo" | "backdrop";

export interface UniversityMediaSource {
	readonly type: "image/avif" | "image/webp";
	readonly srcSet: string;
}

export interface ResolvedUniversityMedia {
	readonly sources: readonly UniversityMediaSource[];
	readonly fallbackSrc: string;
}

const FILE_EXTENSION_PATTERN = /\.[a-z0-9]{2,5}$/i;

function splitUrlSuffix(url: string): { base: string; suffix: string } {
	const match = /^([^?#]*)(.*)$/.exec(url);
	return {
		base: match?.[1] ?? url,
		suffix: match?.[2] ?? "",
	};
}

export function isSafeMediaUrl(url: string | null | undefined): url is string {
	if (!url) return false;
	const trimmed = url.trim();
	if (!trimmed) return false;
	const { base } = splitUrlSuffix(trimmed);
	if (!base || base.endsWith("/")) return false;
	if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
	try {
		const parsed = new URL(trimmed);
		return parsed.protocol === "https:" || parsed.protocol === "http:";
	} catch {
		return false;
	}
}

export function hasFileExtension(url: string): boolean {
	const { base } = splitUrlSuffix(url);
	const lastSegment = base.slice(base.lastIndexOf("/") + 1);
	return FILE_EXTENSION_PATTERN.test(lastSegment);
}

/**
 * Resolves a catalog media path into `<picture>` `<source>` entries plus a
 * fallback `<img>` `src` so browsers fetch only the smallest supported format.
 *
 * - Explicit extensions (e.g. `/assets/unsa/logo.svg`) are served as-is.
 * - Extensionless logos resolve to `.avif` -> `.webp`.
 * - Extensionless backdrops resolve to `.avif` -> `.webp` -> `.jpg`.
 */
export function resolveUniversityMedia(
	url: string | null | undefined,
	kind: UniversityMediaKind,
): ResolvedUniversityMedia | null {
	if (!isSafeMediaUrl(url)) return null;
	const trimmed = url.trim();
	if (hasFileExtension(trimmed)) {
		return {
			sources: [],
			fallbackSrc: trimmed,
		};
	}

	const { base, suffix } = splitUrlSuffix(trimmed);
	if (kind === "logo") {
		return {
			sources: [{ type: "image/avif", srcSet: `${base}.avif${suffix}` }],
			fallbackSrc: `${base}.webp${suffix}`,
		};
	}

	return {
		sources: [
			{ type: "image/avif", srcSet: `${base}.avif${suffix}` },
			{ type: "image/webp", srcSet: `${base}.webp${suffix}` },
		],
		fallbackSrc: `${base}.jpg${suffix}`,
	};
}
