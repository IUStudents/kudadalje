import type { Locale } from "../lib/locale";
import {
	getUniversityBySlug,
	type ProgramDetails,
	universitiesData,
} from "./universities";

export type ProgramParams = {
	uni: string;
	faculty: string;
	program: string;
};

export function resolveProgram(params: ProgramParams, locale: Locale) {
	const university = getUniversityBySlug(params.uni);
	const faculty = university?.faculties.find((f) => f.id === params.faculty);
	const program = faculty?.programs.find((p) => p.slug === params.program);
	if (!university || !faculty || !program) return;

	// Only send this offering to the client, without the rest of the catalog or forum.
	const details: ProgramDetails = program.details?.[locale] ?? {};
	return {
		name: program.name[locale],
		id: program.id,
		university: university.fullName[locale],
		abbreviation: university.name[locale],
		faculty: faculty.name[locale],
		tabLabel: faculty.tabLabel[locale],
		field: program.field ?? faculty.field ?? "general",
		bookmarkKey: `${university.slug}/${faculty.id}/${program.id}`,
		details,
	};
}

export type ProgramDetailData = NonNullable<ReturnType<typeof resolveProgram>>;

// Old links only identify a slug. Never guess between universities.
export function findProgramMatches(slug: string): ProgramParams[] {
	const matches: ProgramParams[] = [];
	for (const university of universitiesData) {
		for (const faculty of university.faculties) {
			if (faculty.programs.some((p) => p.slug === slug)) {
				matches.push({
					uni: university.slug,
					faculty: faculty.id,
					program: slug,
				});
			}
		}
	}
	return matches;
}
