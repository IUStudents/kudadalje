import { getUniversityBySlug } from "../../data/universities";
import type { Locale } from "../locale";

type ForumIntent = { uni: string; faculty?: string };
declare module "@tanstack/react-router" {
	interface HistoryState {
		forumIntent?: ForumIntent;
	}
}

export function resolveForumIntent(
	intent: ForumIntent | undefined,
	locale: Locale,
) {
	if (!intent) return;
	const university = getUniversityBySlug(intent.uni);
	if (!university) return;
	const faculty = university.faculties.find((f) => f.id === intent.faculty)?.id;
	return {
		to: "/{-$locale}/universities/$uni" as const,
		params: {
			uni: university.slug,
			locale: locale === "en" ? "en" : undefined,
		},
		search: { faculty },
		hash: "forum",
	};
}
