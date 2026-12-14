import en from "../../../content/i18n/en.json";
import { quizQuestions, quizSubjects } from "./content";
import type { Likert, Preferences } from "./types.ts";

export type QuizStep =
	| { kind: "intro" }
	| { kind: "question"; index: number }
	| { kind: "preferences" }
	| { kind: "results" };

export type QuizState = {
	step: QuizStep;
	answers: Record<string, Likert>;
	preferences: Preferences;
};

export const STORAGE_KEY = "kudadalje.quiz.v1";

export const initialPreferences: Preferences = {
	subjects: [],
	institutionType: "any",
	language: "any",
	// Starting position configured alongside the slider bounds in the content.
	budget: en.quiz.preferences.budget.options.default,
};

export const initialState: QuizState = {
	step: { kind: "intro" },
	answers: {},
	preferences: initialPreferences,
};

export function isQuizState(value: unknown): value is QuizState {
	if (!value || typeof value !== "object") return false;
	const { step, answers, preferences: p } = value as Partial<QuizState>;
	if (
		!step ||
		!p ||
		!answers ||
		typeof answers !== "object" ||
		Array.isArray(answers)
	)
		return false;
	const ids = quizQuestions.map((q) => q.id);
	if (
		!Object.entries(answers).every(
			([id, v]) => ids.includes(id) && [1, 2, 3, 4, 5].includes(v),
		)
	)
		return false;
	if (
		!Array.isArray(p.subjects) ||
		!p.subjects.every((s) => quizSubjects.includes(s)) ||
		!["public", "private", "any"].includes(p.institutionType) ||
		!["bs", "en", "any"].includes(p.language) ||
		!Number.isFinite(p.budget)
	)
		return false;
	switch (step.kind) {
		case "intro":
			return true;
		case "question":
			return Number.isInteger(step.index) && !!quizQuestions[step.index];
		case "preferences":
		case "results":
			return ids.every((id) => answers[id] !== undefined);
		default:
			return false;
	}
}
