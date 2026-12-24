import type {
	QuizRecommendations,
	QuizRecommendationsBody,
	RecommendedOccupation,
	RecommendedProgram,
} from "../../contracts/quiz.js";
import type {
	CandidateProgram,
	OccupationCandidate,
	QuizRepository,
} from "./quiz.repository.js";
import { subjectsForOccupation } from "./quiz.subjects.js";

const RESULT_COUNT = 3;
/** Enough to survive the subject bonus and the variety rule. */
const CANDIDATE_LIMIT = 60;
const SUBJECT_BONUS = 5;
const SUBJECT_BONUS_MAX = 10;
const MAX_PERCENT = 99;
const RIASEC = ["R", "I", "A", "S", "E", "C"] as const;
const COLUMN = { R: "r", I: "i", A: "a", S: "s", E: "e", C: "c" } as const;

type Preferences = QuizRecommendationsBody["preferences"];

function preferenceMisses(
	program: CandidateProgram,
	preferences: Preferences,
): RecommendedProgram["misses"] {
	const misses: RecommendedProgram["misses"] = [];
	if (
		preferences.institutionType !== "any" &&
		program.sector !== preferences.institutionType
	)
		misses.push("institutionType");
	if (
		preferences.language !== "any" &&
		program.teachingLanguage !== preferences.language
	)
		misses.push("language");
	// Unknown tuition is not a miss, and a budget-funded place has no tuition.
	if (
		!program.hasBudgetPlaces &&
		program.tuitionBam !== null &&
		program.tuitionBam > preferences.budget
	)
		misses.push("budget");
	return misses;
}

/** Best matches that lead to different programs, then the next best to fill up. */
function pickVaried<T extends { candidate: OccupationCandidate }>(
	ranked: readonly T[],
): T[] {
	const picked: T[] = [];
	const usedPrograms = new Set<string>();
	for (const item of ranked) {
		if (picked.length === RESULT_COUNT) return picked;
		const ids = item.candidate.programs.map(({ id }) => id);
		if (ids.some((id) => usedPrograms.has(id))) continue;
		picked.push(item);
		for (const id of ids) usedPrograms.add(id);
	}
	const rest = ranked.filter((item) => !picked.includes(item));
	const chosen = new Set([
		...picked,
		...rest.slice(0, RESULT_COUNT - picked.length),
	]);
	return ranked.filter((item) => chosen.has(item));
}

/** Turns quiz scores into occupations and the programs that lead to them. */
export class QuizService {
	constructor(private repo: QuizRepository) {}

	async recommend({
		scores,
		preferences,
		locale,
	}: QuizRecommendationsBody): Promise<QuizRecommendations> {
		// Without any interest there is no profile to compare.
		if (Object.values(scores).every((score) => score === 0))
			return { occupations: [] };

		const candidates = await this.repo.findOccupationCandidates(
			scores,
			locale,
			CANDIDATE_LIMIT,
		);
		const ranked = candidates
			.map((candidate) => {
				const matchedSubjects = subjectsForOccupation(
					candidate.onetCode,
				).filter((subject) => preferences.subjects.includes(subject));
				const bonus = Math.min(
					matchedSubjects.length * SUBJECT_BONUS,
					SUBJECT_BONUS_MAX,
				);
				return {
					candidate,
					matchedSubjects,
					points: candidate.similarity * 100 + bonus,
				};
			})
			.sort((a, b) => b.points - a.points);

		return {
			occupations: pickVaried(ranked).map(
				({ candidate, matchedSubjects, points }): RecommendedOccupation => ({
					slug: candidate.slug,
					name: candidate.name,
					percent: Math.min(Math.round(points), MAX_PERCENT),
					strongestType: RIASEC.reduce((best, type) =>
						scores[COLUMN[type]] * candidate[COLUMN[type]] >
						scores[COLUMN[best]] * candidate[COLUMN[best]]
							? type
							: best,
					),
					matchedSubjects,
					programs: candidate.programs
						.map((program) => {
							const { id: _id, sector: _sector, ...fields } = program;
							return {
								...fields,
								misses: preferenceMisses(program, preferences),
							};
						})
						.sort((a, b) => a.misses.length - b.misses.length),
				}),
			),
		};
	}
}
