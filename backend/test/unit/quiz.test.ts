import { readFileSync } from "node:fs";
import Fastify from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { QuizRecommendationsBody } from "../../src/contracts/quiz.js";
import { catalogRoutes } from "../../src/modules/catalog/catalog.routes.js";
import type {
	CandidateProgram,
	OccupationCandidate,
	QuizRepository,
} from "../../src/modules/quiz/quiz.repository.js";
import { quizRoutes } from "../../src/modules/quiz/quiz.routes.js";
import { QuizService } from "../../src/modules/quiz/quiz.service.js";
import { subjectsForOccupation } from "../../src/modules/quiz/quiz.subjects.js";
import { authGuardsPlugin } from "../../src/plugins/auth-guards.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

function program(
	id: string,
	overrides: Partial<CandidateProgram> = {},
): CandidateProgram {
	return {
		id,
		slug: id,
		name: id,
		facultySlug: "etf",
		facultyName: "Faculty",
		universitySlug: "unsa",
		universityCode: "UNSA",
		universityName: "University",
		sector: "public",
		teachingLanguage: "bs",
		tuitionBam: null,
		hasBudgetPlaces: false,
		...overrides,
	};
}

function occupation(
	slug: string,
	similarity: number,
	programs: CandidateProgram[],
	overrides: Partial<OccupationCandidate> = {},
): OccupationCandidate {
	return {
		slug,
		name: slug,
		onetCode: null,
		similarity,
		r: 10,
		i: 90,
		a: 0,
		s: 0,
		e: 0,
		c: 50,
		programs,
		...overrides,
	};
}

const body: QuizRecommendationsBody = {
	locale: "bs",
	scores: { r: 80, i: 90, a: 0, s: 0, e: 0, c: 40 },
	preferences: {
		subjects: [],
		institutionType: "any",
		language: "any",
		budget: 5000,
	},
};

async function recommend(
	candidates: OccupationCandidate[],
	preferences: Partial<QuizRecommendationsBody["preferences"]> = {},
	scores = body.scores,
) {
	const findOccupationCandidates = vi.fn().mockResolvedValue(candidates);
	const service = new QuizService({
		findOccupationCandidates,
	} as unknown as QuizRepository);
	const { occupations } = await service.recommend({
		...body,
		scores,
		preferences: { ...body.preferences, ...preferences },
	});
	return { occupations, findOccupationCandidates };
}

describe("quiz recommendations", () => {
	it("returns the three closest occupations and the strongest shared type", async () => {
		const { occupations } = await recommend([
			occupation("a", 0.91, [program("p1")]),
			occupation("b", 0.9, [program("p2")]),
			occupation("c", 0.8, [program("p3")]),
			occupation("d", 0.7, [program("p4")]),
		]);
		expect(occupations.map(({ slug }) => slug)).toEqual(["a", "b", "c"]);
		expect(occupations[0]).toMatchObject({ percent: 91, strongestType: "I" });
	});

	it("skips occupations that lead to the same programs", async () => {
		const shared = program("medicine");
		const { occupations } = await recommend([
			occupation("family-doctor", 0.98, [shared]),
			occupation("pediatrician", 0.97, [shared, program("other")]),
			occupation("pharmacist", 0.9, [program("pharmacy")]),
			occupation("nurse", 0.8, [program("nursing")]),
		]);
		expect(occupations.map(({ slug }) => slug)).toEqual([
			"family-doctor",
			"pharmacist",
			"nurse",
		]);
	});

	it("fills up with the next best when too few differ, in match order", async () => {
		const shared = program("medicine");
		const { occupations } = await recommend([
			occupation("a", 0.98, [shared]),
			occupation("b", 0.97, [shared]),
			occupation("c", 0.96, [shared]),
			occupation("d", 0.5, [program("other")]),
		]);
		expect(occupations.map(({ slug }) => slug)).toEqual(["a", "b", "d"]);
	});

	it("adds a capped subject bonus", async () => {
		const { occupations } = await recommend(
			[
				occupation("chemist", 0.86, [program("p1")]),
				occupation("developer", 0.8, [program("p2")], {
					onetCode: "15-1252.00",
				}),
			],
			{ subjects: ["math", "informatics", "art"] },
		);
		expect(occupations[0]).toMatchObject({
			slug: "developer",
			percent: 90,
			matchedSubjects: ["informatics", "math"],
		});
		const { occupations: capped } = await recommend(
			[occupation("x", 1, [program("p")], { onetCode: "15-1252.00" })],
			{ subjects: ["math", "informatics"] },
		);
		expect(capped[0]?.percent).toBe(99);
	});

	it("moves programs that miss a preference last and says why", async () => {
		const { occupations } = await recommend(
			[
				occupation("a", 0.9, [
					program("expensive", { tuitionBam: 9000 }),
					program("private-en", { sector: "private", teachingLanguage: "en" }),
					program("unknown-tuition"),
					program("budget-place", { tuitionBam: 9000, hasBudgetPlaces: true }),
				]),
			],
			{ institutionType: "public", language: "bs" },
		);
		expect(
			occupations[0]?.programs.map(({ slug, misses }) => [slug, misses]),
		).toEqual([
			["unknown-tuition", []],
			["budget-place", []],
			["expensive", ["budget"]],
			["private-en", ["institutionType", "language"]],
		]);
	});

	it("does not query for a profile without any interest", async () => {
		const { occupations, findOccupationCandidates } = await recommend(
			[],
			{},
			{
				r: 0,
				i: 0,
				a: 0,
				s: 0,
				e: 0,
				c: 0,
			},
		);
		expect(occupations).toEqual([]);
		expect(findOccupationCandidates).not.toHaveBeenCalled();
	});

	it("knows the subjects of every imported occupation", () => {
		const sql = readFileSync(
			new URL("../../prisma/catalog/import-occupations.sql", import.meta.url),
			"utf8",
		);
		const codes = new Set(sql.match(/\d{2}-\d{4}\.\d{2}/g));
		expect(codes.size).toBe(127);
		for (const code of codes)
			expect(subjectsForOccupation(code), code).not.toHaveLength(0);
		expect(subjectsForOccupation(null)).toEqual([]);
	});
});

describe("quiz and program routes", () => {
	let app: Fastify.FastifyInstance | undefined;
	afterEach(async () => {
		await app?.close();
	});

	async function build(rows: unknown[]) {
		const query = vi.fn().mockResolvedValue(rows);
		app = Fastify();
		app.setValidatorCompiler(validatorCompiler);
		app.setSerializerCompiler(serializerCompiler);
		app.decorate("prisma", { $queryRaw: query } as never);
		await app.register(authGuardsPlugin);
		await app.register(errorHandlerPlugin);
		await app.register(quizRoutes, { prefix: "/quiz" });
		await app.register(catalogRoutes, { prefix: "/catalog" });
		return { app, query };
	}

	it("answers with one query and hides internal fields", async () => {
		const { app, query } = await build([occupation("a", 0.9, [program("p1")])]);
		const response = await app.inject({
			method: "POST",
			url: "/quiz/recommendations",
			payload: body,
		});
		expect(response.statusCode).toBe(200);
		expect(query).toHaveBeenCalledOnce();
		const [result] = response.json().occupations;
		expect(result.programs[0]).toMatchObject({ slug: "p1", misses: [] });
		expect(result.programs[0]).not.toHaveProperty("sector");
		expect(result).not.toHaveProperty("onetCode");
	});

	it.each([
		{ ...body, scores: { ...body.scores, r: 101 } },
		{ ...body, locale: "de" },
		{ ...body, preferences: { ...body.preferences, subjects: ["magic"] } },
	])("rejects invalid input %#", async (payload) => {
		const { app, query } = await build([]);
		const response = await app.inject({
			method: "POST",
			url: "/quiz/recommendations",
			payload,
		});
		expect(response.statusCode).toBe(400);
		expect(query).not.toHaveBeenCalled();
	});

	it("returns a localized program or 404", async () => {
		const detail = {
			id: "00000000-0000-4000-8000-000000000001",
			slug: "ekonomija",
			name: "Economics",
			level: "bachelor",
			ects: 240,
			teachingLanguage: "en",
			status: "draft",
			durationSemesters: 8,
			hasEntranceExam: null,
			description: "About",
			tuitionBam: 8300,
			hasBudgetPlaces: false,
			facultyName: "Faculty",
			universityCode: "IUS",
			universityName: "University",
		};
		const { app, query } = await build([detail]);
		const url = "/catalog/programs/ius/fba/ekonomija?locale=en";
		const response = await app.inject(url);
		expect(response.json()).toEqual(detail);
		expect(query.mock.calls[0]).toContain("en");
		query.mockResolvedValue([]);
		expect((await app.inject(url)).statusCode).toBe(404);
	});
});
