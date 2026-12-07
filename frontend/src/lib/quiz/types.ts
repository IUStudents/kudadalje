export const RIASEC_TYPES = ["R", "I", "A", "S", "E", "C"] as const;
export type RiasecType = (typeof RIASEC_TYPES)[number];

export type Likert = 1 | 2 | 3 | 4 | 5;

export type QuizQuestion = {
	id: string;
	type: RiasecType;
	sourceId: string | null;
	adapted: boolean;
	text: { bs: string; en: string };
};

export type Subject =
	| "math"
	| "physics"
	| "chemistry"
	| "biology"
	| "informatics"
	| "languages"
	| "history"
	| "art"
	| "economics";

export type InstitutionPreference = "public" | "private" | "any";
export type LanguagePreference = "bs" | "en" | "any";
export type BudgetPreference = "free" | "upTo2000" | "any";

export type Preferences = {
	subjects: Subject[];
	institutionType: InstitutionPreference;
	language: LanguagePreference;
	budget: BudgetPreference;
};

export type QuizProgram = {
	slug: string;
	/** Three-letter Holland code, strongest letter first, e.g. "IRC". */
	riasec: string;
	subjects: Subject[];
	type: "public" | "private";
	language: "bs" | "en";
	tuitionKm: number;
};

export type Scores = Record<RiasecType, number>;

export type Profile = {
	/** Strongest type, plus the runner-up when it is clearly present. */
	top: [RiasecType] | [RiasecType, RiasecType];
	/** True when no interest stands out clearly. */
	flat: boolean;
};

export type FilterMiss = "institutionType" | "language" | "budget";

export type ProgramMatch = {
	program: QuizProgram;
	/** 0–99 */
	percent: number;
	/** Program letter that contributes most to the match. */
	strongestType: RiasecType;
	matchedSubjects: Subject[];
	/** Filters this program fails; empty when it passes all of them. */
	misses: FilterMiss[];
};
