import { useDemoSession } from "../demoSession";
import { initialState, type QuizStep } from "./state";
import type { Likert, Preferences } from "./types";

export type { QuizStep } from "./state";

export function useQuizState() {
	const { quiz: state, setQuiz } = useDemoSession();
	return {
		state,
		goTo: (step: QuizStep) => setQuiz({ ...state, step }),
		answer: (id: string, value: Likert) =>
			setQuiz({ ...state, answers: { ...state.answers, [id]: value } }),
		setPreferences: (preferences: Preferences) =>
			setQuiz({ ...state, preferences }),
		reset: () =>
			setQuiz({ ...initialState, step: { kind: "question", index: 0 } }),
	};
}
