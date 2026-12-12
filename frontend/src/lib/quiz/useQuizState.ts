import { useCallback, useEffect, useState } from "react";
import en from "../../../content/i18n/en.json";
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

const STORAGE_KEY = "kudadalje.quiz.v1";

export const initialPreferences: Preferences = {
	subjects: [],
	institutionType: "any",
	language: "any",
	// Starting position configured alongside the slider bounds in the content.
	budget: en.quiz.preferences.budget.options.default,
};

const initialState: QuizState = {
	step: { kind: "intro" },
	answers: {},
	preferences: initialPreferences,
};

function isQuizState(value: unknown): value is QuizState {
	if (typeof value !== "object" || value === null) return false;
	const candidate = value as Partial<QuizState>;
	return (
		typeof candidate.step === "object" &&
		candidate.step !== null &&
		typeof candidate.answers === "object" &&
		candidate.answers !== null &&
		typeof candidate.preferences === "object" &&
		candidate.preferences !== null &&
		Array.isArray(candidate.preferences.subjects) &&
		// Older saved states used string budget options ("free", "any").
		typeof candidate.preferences.budget === "number" &&
		Number.isFinite(candidate.preferences.budget)
	);
}

export function readStoredState(key = STORAGE_KEY): QuizState {
	try {
		const raw = window.sessionStorage.getItem(key);
		if (!raw) return initialState;
		const parsed: unknown = JSON.parse(raw);
		return isQuizState(parsed) ? parsed : initialState;
	} catch {
		// Storage can be unavailable (private mode, blocked cookies).
		return initialState;
	}
}

/**
 * Quiz progress kept in sessionStorage so a refresh does not lose answers.
 * Nothing is sent to a server.
 */
export function useQuizState() {
	const [state, setState] = useState<QuizState>(readStoredState);

	useEffect(() => {
		try {
			window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
		} catch {
			// Ignore: progress just won't survive a refresh.
		}
	}, [state]);

	const goTo = useCallback((step: QuizStep) => {
		setState((current) => ({ ...current, step }));
	}, []);

	const answer = useCallback((questionId: string, value: Likert) => {
		setState((current) => ({
			...current,
			answers: { ...current.answers, [questionId]: value },
		}));
	}, []);

	const setPreferences = useCallback((preferences: Preferences) => {
		setState((current) => ({ ...current, preferences }));
	}, []);

	const reset = useCallback(() => {
		setState({ ...initialState, step: { kind: "question", index: 0 } });
	}, []);

	return { state, goTo, answer, setPreferences, reset };
}
