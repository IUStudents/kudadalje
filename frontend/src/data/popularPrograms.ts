import type { Locale, Translations } from "../lib/i18n";
import { getTranslations } from "../lib/i18n";

// TODO (Q11): PLACEHOLDER DATA ONLY.
// The real Popular Programs list will be held in the database and served
// by the Catalog API once the database is implemented (Dev 2).
// When that lands, replace `getPopularPrograms` with an API/DB fetch that
// returns the same `ProgramSummary[]` shape — do NOT change the components.
// Until then, names/descriptions come from content/i18n/{en,bs}.json only.

export type ProgramIconId =
	| "engineering"
	| "economics"
	| "medicine"
	| "law"
	| "psychology";

export type ProgramSlug =
	| "engineering"
	| "economics"
	| "medicine"
	| "law"
	| "psychology";

export type ProgramSummary = {
	id: ProgramSlug;
	slug: ProgramSlug;
	href: string;
	iconId: ProgramIconId;
	nameKey: ProgramSlug;
};

type PopularProgramEntry = { slug: ProgramSlug; iconId: ProgramIconId };

const POPULAR_PROGRAM_ORDER: PopularProgramEntry[] = [
	{ slug: "engineering", iconId: "engineering" },
	{ slug: "economics", iconId: "economics" },
	{ slug: "medicine", iconId: "medicine" },
	{ slug: "law", iconId: "law" },
	{ slug: "psychology", iconId: "psychology" },
];

export function getPopularPrograms(
	locale: Locale = "en",
): Array<ProgramSummary & { name: string; description: string }> {
	const t: Translations = getTranslations(locale);
	return POPULAR_PROGRAM_ORDER.map(({ slug, iconId }) => ({
		id: slug,
		slug,
		href: `/programs/${slug}`,
		iconId,
		nameKey: slug,
		name: t.home.popular.programs[slug].name,
		description: t.home.popular.programs[slug].description,
	}));
}

export function getPopularSection(locale: Locale = "en") {
	const t = getTranslations(locale);
	return {
		title: t.home.popular.title,
		seeAll: t.home.popular.seeAll,
		seeAllHref: t.home.popular.seeAllHref,
		allPrograms: t.home.popular.allPrograms,
		programs: getPopularPrograms(locale),
	};
}
