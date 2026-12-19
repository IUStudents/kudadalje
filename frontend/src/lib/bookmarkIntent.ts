import { programLink } from "../data/navigation";
import { getUniversityBySlug } from "../data/universities";
import { resolveBookmark } from "./activity";
import type { Locale } from "./locale";

type BookmarkIntent = {
	key: string;
	origin: "university" | "program";
	faculty?: string;
};

declare module "@tanstack/react-router" {
	interface HistoryState {
		bookmarkIntent?: BookmarkIntent;
	}
}

// Only build return links from known catalog entries. Never navigate to a supplied URL.
export function resolveBookmarkIntent(
	intent: BookmarkIntent | undefined,
	locale: Locale,
) {
	if (!intent || typeof intent.key !== "string") return;
	const item = resolveBookmark(intent.key, locale);
	if (!item) return;
	const { key, name, uni, faculty, program, programSlug } = item;
	if (intent.origin === "program" && faculty && programSlug) {
		return {
			key,
			name,
			destination: programLink(locale, uni, faculty, programSlug),
		};
	}
	if (intent.origin !== "university") return;
	const selected =
		faculty ??
		getUniversityBySlug(uni)?.faculties.find((f) => f.id === intent.faculty)
			?.id;
	return {
		key,
		name,
		destination: {
			to: "/{-$locale}/universities/$uni" as const,
			params: { uni, locale: locale === "en" ? "en" : undefined },
			search: { faculty: selected },
			hash: program ? `program-${program}` : faculty ? "faculty" : undefined,
		},
	};
}
