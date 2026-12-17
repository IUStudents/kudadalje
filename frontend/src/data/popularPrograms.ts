import type { Locale, Translations } from "../lib/locale.ts";
import { localizeHref } from "./navigation";

// TODO (Q11): PLACEHOLDER DATA ONLY.
// The real Popular Programs list will be held in the database and served
// by the Catalog API once the database is implemented (Dev 2).
// When that lands, replace `getPopularPrograms` with an API/DB fetch that
// returns the same `ProgramSummary[]` shape — do NOT change the components.
// Until then, names/descriptions come from content/i18n/{en,bs}.json only.

type HomeTranslations = Translations<"home">["home"];
type PopularTranslations = HomeTranslations["popular"];

export type ProgramSlug = keyof PopularTranslations["programs"];
export type ProgramIconId = ProgramSlug;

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

export function isPopularProgramCategory(slug: string) {
	return POPULAR_PROGRAM_ORDER.some((entry) => entry.slug === slug);
}

export function getPopularPrograms(
	locale: Locale,
	translations: PopularTranslations,
): Array<ProgramSummary & { name: string; description: string }> {
	return POPULAR_PROGRAM_ORDER.map(({ slug, iconId }) => ({
		id: slug,
		slug,
		href: localizeHref(`/programs/${slug}`, locale),
		iconId,
		nameKey: slug,
		name: translations.programs[slug].name,
		description: translations.programs[slug].description,
	}));
}

export function getPopularSection(
	locale: Locale,
	translations: PopularTranslations,
) {
	return {
		title: translations.title,
		seeAll: translations.seeAll,
		seeAllHref: localizeHref(translations.seeAllHref, locale),
		allPrograms: translations.allPrograms,
		programs: getPopularPrograms(locale, translations),
	};
}
