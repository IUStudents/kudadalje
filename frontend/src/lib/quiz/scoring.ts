import {
	type FilterMiss,
	type Likert,
	type Preferences,
	type Profile,
	type ProgramMatch,
	type QuizProgram,
	type QuizQuestion,
	RIASEC_TYPES,
	type RiasecType,
	type Scores,
} from "./types.ts";

/** Weights for the 1st, 2nd and 3rd letter of a program's code. */
const LETTER_WEIGHTS = [3, 2, 1] as const;
const SUBJECT_BONUS = 5;
const SUBJECT_BONUS_MAX = 10;
const MAX_PERCENT = 99;
/**
 * A type at or above this score counts as a clear interest. If even the top
 * type is below it, or all types are within FLAT_SPREAD, the profile is "flat".
 */
const CLEAR_SCORE = 40;
const FLAT_SPREAD = 10;

export const BUDGET_LIMITS_KM: Record<Preferences["budget"], number> = {
	free: 0,
	upTo2000: 2000,
	any: Number.POSITIVE_INFINITY,
};

function isRiasecType(value: string): value is RiasecType {
	return (RIASEC_TYPES as readonly string[]).includes(value);
}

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

function programLetters(program: QuizProgram): RiasecType[] {
	return [...program.riasec.toUpperCase()].filter(isRiasecType).slice(0, 3);
}

function filterMisses(
	program: QuizProgram,
	preferences: Preferences,
): FilterMiss[] {
	const misses: FilterMiss[] = [];
	if (
		preferences.institutionType !== "any" &&
		program.type !== preferences.institutionType
	) {
		misses.push("institutionType");
	}
	if (
		preferences.language !== "any" &&
		program.language !== preferences.language
	) {
		misses.push("language");
	}
	if (program.tuitionKm > BUDGET_LIMITS_KM[preferences.budget]) {
		misses.push("budget");
	}
	return misses;
}

export function matchProgram(
	program: QuizProgram,
	scores: Scores,
	preferences: Preferences,
): ProgramMatch {
	const letters = programLetters(program);
	// Cosine similarity between the person's six scores and the program's
	// vector (3, 2, 1 on its letters, 0 elsewhere). It compares the *shape*
	// of the profile, so a pure Investigator matches an "IRC" program well
	// even though their R and C scores are 0.
	let dot = 0;
	let programNormSq = 0;
	let strongestType: RiasecType = letters[0] ?? "R";
	let strongestContribution = -1;
	letters.forEach((letter, index) => {
		const weight = LETTER_WEIGHTS[index] ?? 0;
		const contribution = weight * scores[letter];
		dot += contribution;
		programNormSq += weight * weight;
		if (contribution > strongestContribution) {
			strongestContribution = contribution;
			strongestType = letter;
		}
	});
	const scoreNorm = Math.sqrt(
		RIASEC_TYPES.reduce((sum, type) => sum + scores[type] ** 2, 0),
	);
	const denominator = scoreNorm * Math.sqrt(programNormSq);
	const similarity = denominator === 0 ? 0 : dot / denominator;
	const matchedSubjects = program.subjects.filter((subject) =>
		preferences.subjects.includes(subject),
	);
	const bonus = Math.min(
		matchedSubjects.length * SUBJECT_BONUS,
		SUBJECT_BONUS_MAX,
	);
	const percent = Math.min(Math.round(similarity * 100) + bonus, MAX_PERCENT);
	return {
		program,
		percent,
		strongestType,
		matchedSubjects,
		misses: filterMisses(program, preferences),
	};
}

/**
 * Top `limit` programs. Programs that pass every filter come first; if fewer
 * than `limit` pass, the best of the rest fill the gap and keep their `misses`
 * so the UI can say which filter they fail.
 */
export function rankPrograms(
	programs: readonly QuizProgram[],
	scores: Scores,
	preferences: Preferences,
	limit = 3,
): ProgramMatch[] {
	const matches = programs
		.map((program) => matchProgram(program, scores, preferences))
		.sort((a, b) => b.percent - a.percent);
	const passing = matches.filter((match) => match.misses.length === 0);
	const failing = matches.filter((match) => match.misses.length > 0);
	return [...passing, ...failing].slice(0, limit);
}
