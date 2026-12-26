import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { quizRecommendationsOptions } from "../api";
import type { Locale } from "../locale";
import { buildQuizResultSummary, type QuizCopy } from "./resultSummary";
import { getProfile } from "./scoring";
import type { Preferences, Scores } from "./types";

/** The profile is ready at once. Occupations follow from the API. */
export function useQuizResult(
	t: QuizCopy,
	scores: Scores,
	preferences: Preferences,
	locale: Locale,
) {
	const { data, isError, isFetching, refetch } = useQuery(
		quizRecommendationsOptions(scores, preferences, locale),
	);
	const summary = useMemo(
		() =>
			buildQuizResultSummary(t, scores, getProfile(scores), data ?? [], locale),
		[t, scores, data, locale],
	);
	return {
		summary,
		status: data
			? ("ready" as const)
			: isError && !isFetching
				? ("error" as const)
				: ("loading" as const),
		retry: () => void refetch(),
	};
}
export type QuizResultStatus = ReturnType<typeof useQuizResult>["status"];
