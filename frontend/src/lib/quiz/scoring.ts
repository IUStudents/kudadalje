import {
	type Likert,
	type Profile,
	type QuizQuestion,
	RIASEC_TYPES,
	type RiasecType,
	type Scores,
} from "./types.ts";

/**
 * A type at or above this score counts as a clear interest. If even the top
 * type is below it, or all types are within FLAT_SPREAD, the profile is "flat".
 */
const CLEAR_SCORE = 40;
const FLAT_SPREAD = 10;

/**
 * Per-type score on 0–100. Each type's answers are averaged and rescaled,
 * so unanswered items do not drag a type down; an unanswered type scores 0.
 */
export function computeScores(
	questions: readonly QuizQuestion[],
	answers: Readonly<Record<string, Likert>>,
): Scores {
	const sums = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
	const counts = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
	for (const question of questions) {
		const answer = answers[question.id];
		if (answer === undefined) continue;
		sums[question.type] += answer;
		counts[question.type] += 1;
	}
	const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
	for (const type of RIASEC_TYPES) {
		const count = counts[type];
		if (count === 0) continue;
		scores[type] = Math.round(((sums[type] / count - 1) / 4) * 100);
	}
	return scores;
}

/** Types sorted by score, strongest first; ties keep RIASEC order. */
export function rankTypes(scores: Scores): RiasecType[] {
	return [...RIASEC_TYPES].sort((a, b) => scores[b] - scores[a]);
}

/** Up to three strongest letters, e.g. "IRC". Types without any interest are left out. */
export function hollandCode(scores: Scores): string {
	return rankTypes(scores)
		.filter((type) => scores[type] > 0)
		.slice(0, 3)
		.join("");
}

export function getProfile(scores: Scores): Profile {
	const ranked = rankTypes(scores);
	const first = ranked[0] ?? "R";
	const second = ranked[1] ?? first;
	const last = ranked[ranked.length - 1] ?? first;
	const flat =
		scores[first] < CLEAR_SCORE || scores[first] - scores[last] < FLAT_SPREAD;
	// Only name a second type the person actually shows interest in.
	const top: Profile["top"] =
		scores[second] >= CLEAR_SCORE ? [first, second] : [first];
	return { top, flat };
}
