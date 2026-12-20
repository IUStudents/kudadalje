import type { Locale, Translations } from "../lib/locale";
import {
	type ProgramDetailData,
	type ProgramFactKey,
	type ProgramParams,
	programFacts,
	resolveProgram,
} from "./programs";
import { universitiesData } from "./universities";

declare module "@tanstack/react-router" {
	interface HistoryState {
		compareIntent?: ProgramParams;
	}
}

export type ProgramSelection = Partial<ProgramParams>;
export type ComparisonCategory = "overview" | "study" | "prosAndCons";
export type ComparisonCopy = Translations<
	"compare" | "programDetail" | "universityDetail"
>;
export type Offering = { params: ProgramParams; data: ProgramDetailData };

export function resolveSelection(
	selection: ProgramSelection | undefined,
	locale: Locale,
): Offering | undefined {
	const { uni, faculty, program } = selection ?? {};
	if (!uni || !faculty || !program) return;
	const params = { uni, faculty, program };
	const data = resolveProgram(params, locale);
	if (data) return { params, data };
}

export function changeSelection(
	selection: ProgramSelection,
	field: keyof ProgramParams,
	value: string,
): ProgramSelection {
	switch (field) {
		case "uni":
			return { uni: value };
		case "faculty":
			return { uni: selection.uni, faculty: value };
		case "program":
			return { ...selection, program: value };
	}
}

export function selectionOptions(
	selection: ProgramSelection,
	excluded: ProgramSelection,
	locale: Locale,
) {
	const university = universitiesData.find((u) => u.slug === selection.uni);
	const faculty = university?.faculties.find((f) => f.id === selection.faculty);
	return {
		uni: universitiesData.map((u) => ({
			value: u.slug,
			label: `${u.fullName[locale]} (${u.name[locale]})`,
		})),
		faculty: university?.faculties.map((f) => {
			const name = f.name[locale];
			const short = f.tabLabel[locale];
			return {
				value: f.id,
				label: /^[A-Z]+$/.test(short) ? `${name} (${short})` : name,
			};
		}),
		program: faculty?.programs.map((p) => ({
			value: p.slug,
			label: p.name[locale],
			disabled:
				selection.uni === excluded.uni &&
				selection.faculty === excluded.faculty &&
				p.slug === excluded.program,
		})),
	};
}

type Value = string | number | undefined;
export function different(a: Value, b: Value, locale: Locale) {
	const normalize = (v: Value) =>
		typeof v === "string" ? v.trim().toLocaleLowerCase(locale) : v;
	const left = normalize(a);
	const right = normalize(b);
	return (
		left !== undefined &&
		right !== undefined &&
		left !== "" &&
		right !== "" &&
		left !== right
	);
}

export type ComparisonRow = {
	key: "program" | "university" | "faculty" | "institution" | ProgramFactKey;
	label: string;
	values: [string, string];
	different: boolean;
};

export function comparisonRows(
	a: ProgramDetailData,
	b: ProgramDetailData,
	locale: Locale,
	t: ComparisonCopy,
) {
	const { compare, programDetail, universityDetail } = t;
	const display = (value: Value) =>
		value?.toString().trim() || programDetail.unavailable;
	const overview: ComparisonRow[] = (
		["program", "university", "faculty", "institution"] as const
	).map((key) => {
		const field = key === "program" ? "name" : key;
		const format = (item: ProgramDetailData) =>
			field === "institution"
				? universityDetail.institutionType[item.institution]
				: display(item[field]);
		return {
			key,
			label: compare[key],
			values: [format(a), format(b)],
			different: different(a[field], b[field], locale),
		};
	});
	const study: ComparisonRow[] = programFacts.map((key) => ({
		key,
		label: programDetail.facts[key],
		values: [display(a.details[key]), display(b.details[key])],
		different: different(a.details[key], b.details[key], locale),
	}));
	return { overview, study };
}
