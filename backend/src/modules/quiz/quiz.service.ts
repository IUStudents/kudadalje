import {
	type QuizPreferences,
	type QuizRecommendations,
	type QuizRecommendationsBody,
	type QuizResultResponse,
	type QuizScores,
	type QuizSubject,
	quizSubjectSchema,
	type RecommendedOccupation,
	type RecommendedProgram,
	type SaveQuizResultBody,
	type SharedQuizResult,
} from "../../contracts/quiz.js";
import { AppError, NotFoundError } from "../../lib/errors.js";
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
export const QUIZ_RESULT_TTL_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const RIASEC = ["R", "I", "A", "S", "E", "C"] as const;
const COLUMN = { R: "r", I: "i", A: "a", S: "s", E: "e", C: "c" } as const;

type Preferences = QuizRecommendationsBody["preferences"];

/**
 * Three distinct strongest RIASEC letters in descending score order (ties break
 * in RIASEC order). Always satisfies quiz_results.holland_code's DB constraint.
 */
export function computeHollandCode(scores: QuizScores): string {
	return [...RIASEC]
		.sort((a, b) => scores[COLUMN[b]] - scores[COLUMN[a]])
		.slice(0, 3)
		.join("");
}

function normalizeStoredPreferences(stored: {
	subjects: string[];
	institutionType: string;
	language: string;
	budget: number;
}): QuizPreferences {
	const subjects = stored.subjects.filter(
		(subject): subject is QuizSubject =>
			quizSubjectSchema.safeParse(subject).success,
	);
	const institutionType =
		stored.institutionType === "public" || stored.institutionType === "private"
			? stored.institutionType
			: "any";
	const language =
		stored.language === "bs" || stored.language === "en"
			? stored.language
			: "any";
	const budget = Math.max(0, Math.min(1_000_000, Math.trunc(stored.budget)));
	return { subjects, institutionType, language, budget };
}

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

	async saveResult(
		userId: string,
		body: SaveQuizResultBody,
		now = new Date(),
	): Promise<QuizResultResponse> {
		const hollandCode = computeHollandCode(body.scores);
		const expiresAt = new Date(now.getTime() + QUIZ_RESULT_TTL_DAYS * DAY_MS);
		const saved = await this.repo.createQuizResult({
			userId,
			scores: body.scores,
			preferences: body.preferences,
			hollandCode,
			quizVersion: body.quizVersion,
			expiresAt,
		});
		return {
			id: saved.id,
			hollandCode: saved.hollandCode,
			createdAt: saved.createdAt.toISOString(),
			expiresAt: saved.expiresAt?.toISOString() ?? null,
		};
	}

	async getSharedResult(
		id: string,
		locale: QuizRecommendationsBody["locale"],
		now = new Date(),
	): Promise<SharedQuizResult> {
		const stored = await this.repo.findQuizResultById(id);
		if (!stored) {
			throw new NotFoundError("Quiz result not found", "quiz_result_not_found");
		}
		if (stored.expiresAt && stored.expiresAt <= now) {
			throw new AppError(
				"Quiz result link has expired",
				410,
				"quiz_result_expired",
			);
		}
		const scores: QuizScores = {
			r: stored.r,
			i: stored.i,
			a: stored.a,
			s: stored.s,
			e: stored.e,
			c: stored.c,
		};
		const preferences = normalizeStoredPreferences(stored);
		const { occupations } = await this.recommend({
			locale,
			scores,
			preferences,
		});
		return {
			id: stored.id,
			scores,
			preferences,
			hollandCode: stored.hollandCode,
			quizVersion: stored.quizVersion,
			createdAt: stored.createdAt.toISOString(),
			expiresAt: stored.expiresAt?.toISOString() ?? null,
			occupations,
		};
	}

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
