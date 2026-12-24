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
export type BudgetPreference = number;

export type Preferences = {
	subjects: Subject[];
	institutionType: InstitutionPreference;
	language: LanguagePreference;
	budget: BudgetPreference;
};

export type Scores = Record<RiasecType, number>;

export type Profile = {
	/** Strongest type, plus the runner-up when it is clearly present. */
	top: [RiasecType] | [RiasecType, RiasecType];
	/** True when no interest stands out clearly. */
	flat: boolean;
};

export type FilterMiss = "institutionType" | "language" | "budget";
