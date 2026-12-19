import type { Locale } from "../lib/locale";
import { resolveProgram } from "./programs";

// Keep old category links working independently of the featured offerings.
const legacyCategories = new Set([
	"engineering",
	"economics",
	"medicine",
	"law",
	"psychology",
]);

export function isPopularProgramCategory(slug: string) {
	return legacyCategories.has(slug);
}

// Editorial selection until the catalog provides popularity data.
const selections = [
	{
		uni: "ius",
		faculty: "fens",
		program: "softverski-inzinjering",
		icon: "engineering",
	},
	{
		uni: "ibu",
		faculty: "ekonomija",
		program: "ekonomija-i-finansije",
		icon: "economics",
	},
	{ uni: "ssst", faculty: "medicina", program: "medicina", icon: "medicine" },
	{ uni: "unsa", faculty: "pravo", program: "pravo", icon: "law" },
	{ uni: "ius", faculty: "fass", program: "psihologija", icon: "psychology" },
	{ uni: "ssst", faculty: "medicina", program: "farmacija", icon: "pharmacy" },
] as const;

export function getPopularPrograms(locale: Locale) {
	return selections.flatMap((selection) => {
		const offering = resolveProgram(selection, locale);
		if (!offering) return [];
		return [
			{ ...selection, name: offering.name, university: offering.abbreviation },
		];
	});
}

export type ProgramSummary = ReturnType<typeof getPopularPrograms>[number];
