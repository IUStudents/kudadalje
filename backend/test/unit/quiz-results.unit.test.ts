import Fastify from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { describe, expect, it, vi } from "vitest";
import {
	AppError,
	NotFoundError,
	UnauthorizedError,
} from "../../src/lib/errors.js";
import type {
	CreateQuizResultInput,
	OccupationCandidate,
	QuizRepository,
	StoredQuizResult,
} from "../../src/modules/quiz/quiz.repository.js";
import { quizRoutes } from "../../src/modules/quiz/quiz.routes.js";
import {
	computeHollandCode,
	QUIZ_RESULT_TTL_DAYS,
	QuizService,
} from "../../src/modules/quiz/quiz.service.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";

const sampleCandidate: OccupationCandidate = {
	slug: "software-developers",
	onetCode: "15-1252.00",
	name: "Software Developers",
	similarity: 0.94,
	r: 43,
	i: 84,
	a: 23,
	s: 14,
	e: 15,
	c: 77,
	programs: [
		{
			id: "30000000-0000-4000-8000-000000000001",
			slug: "racunarstvo",
			name: "Computer Science",
			facultySlug: "etf",
			facultyName: "ETF",
			universitySlug: "unsa",
			universityCode: "UNSA",
			universityName: "University of Sarajevo",
			sector: "public",
			teachingLanguage: "bs",
			tuitionBam: null,
			hasBudgetPlaces: true,
		},
	],
};

function createStubRepo(overrides: Partial<QuizRepository> = {}) {
	return {
		createQuizResult: vi.fn<QuizRepository["createQuizResult"]>(),
		findQuizResultById: vi.fn<QuizRepository["findQuizResultById"]>(),
		findOccupationCandidates: vi
			.fn<QuizRepository["findOccupationCandidates"]>()
			.mockResolvedValue([sampleCandidate]),
		...overrides,
	} as unknown as QuizRepository;
}

describe("computeHollandCode", () => {
	it("returns top three distinct RIASEC letters sorted descending", () => {
		expect(
			computeHollandCode({ r: 75, i: 100, a: 25, s: 10, e: 20, c: 50 }),
		).toBe("IRC");
	});

	it("breaks ties in RIASEC order and always returns three distinct letters even for all-zero scores", () => {
		expect(computeHollandCode({ r: 0, i: 0, a: 0, s: 0, e: 0, c: 0 })).toBe(
			"RIA",
		);
		expect(
			computeHollandCode({ r: 50, i: 50, a: 50, s: 50, e: 50, c: 50 }),
		).toBe("RIA");
		expect(computeHollandCode({ r: 0, i: 100, a: 0, s: 0, e: 0, c: 0 })).toBe(
			"IRA",
		);
	});
});

describe("QuizService.saveResult and getSharedResult", () => {
	it("saves with server-derived hollandCode, principal userId, and 90-day expiry", async () => {
		const now = new Date("2026-12-26T10:00:00.000Z");
		const expectedExpiry = new Date(
			now.getTime() + QUIZ_RESULT_TTL_DAYS * 24 * 60 * 60 * 1000,
		);
		let received: CreateQuizResultInput | undefined;
		const repo = createStubRepo({
			createQuizResult: vi.fn(async (input: CreateQuizResultInput) => {
				received = input;
				return {
					id: "AbCdEfGhIjKlMnOp",
					r: input.scores.r,
					i: input.scores.i,
					a: input.scores.a,
					s: input.scores.s,
					e: input.scores.e,
					c: input.scores.c,
					hollandCode: input.hollandCode,
					subjects: input.preferences.subjects,
					institutionType: input.preferences.institutionType,
					language: input.preferences.language,
					budget: input.preferences.budget,
					quizVersion: input.quizVersion,
					createdAt: now,
					expiresAt: input.expiresAt,
				};
			}),
		});

		const service = new QuizService(repo);
		const result = await service.saveResult(
			"50000000-0000-4000-8000-000000000001",
			{
				scores: { r: 75, i: 100, a: 0, s: 0, e: 0, c: 50 },
				preferences: {
					subjects: ["informatics", "math"],
					institutionType: "any",
					language: "any",
					budget: 7000,
				},
				quizVersion: 1,
			},
			now,
		);

		expect(received?.userId).toBe("50000000-0000-4000-8000-000000000001");
		expect(received?.hollandCode).toBe("IRC");
		expect(received?.expiresAt.toISOString()).toBe(
			expectedExpiry.toISOString(),
		);
		expect(result).toEqual({
			id: "AbCdEfGhIjKlMnOp",
			hollandCode: "IRC",
			createdAt: now.toISOString(),
			expiresAt: expectedExpiry.toISOString(),
		});
	});

	it("returns anonymous shared result with recommendations and filters legacy subjects", async () => {
		const now = new Date("2026-12-26T10:00:00.000Z");
		const stored: StoredQuizResult = {
			id: "demo-quiz-amin-2026",
			r: 42,
			i: 91,
			a: 67,
			s: 54,
			e: 71,
			c: 83,
			hollandCode: "ICE",
			subjects: ["mathematics", "informatics"],
			institutionType: "any",
			language: "en",
			budget: 12000,
			quizVersion: 1,
			createdAt: new Date("2026-12-20T10:00:00.000Z"),
			expiresAt: new Date("2027-03-20T10:00:00.000Z"),
		};
		const repo = createStubRepo({
			findQuizResultById: vi.fn(async () => stored),
		});

		const service = new QuizService(repo);
		const shared = await service.getSharedResult(
			"demo-quiz-amin-2026",
			"en",
			now,
		);

		expect(shared.id).toBe("demo-quiz-amin-2026");
		expect(shared.preferences.subjects).toEqual(["informatics"]);
		expect(shared.occupations).toHaveLength(1);
		expect("userId" in shared).toBe(false);
	});

	it("throws 404 when result does not exist", async () => {
		const repo = createStubRepo({
			findQuizResultById: vi.fn(async () => null),
		});
		const service = new QuizService(repo);
		await expect(
			service.getSharedResult("missing-result-id", "bs"),
		).rejects.toThrow(NotFoundError);
	});

	it("throws 410 quiz_result_expired when link has expired", async () => {
		const stored: StoredQuizResult = {
			id: "expired-result-id",
			r: 50,
			i: 80,
			a: 40,
			s: 30,
			e: 20,
			c: 60,
			hollandCode: "ICR",
			subjects: [],
			institutionType: "any",
			language: "any",
			budget: 7000,
			quizVersion: 1,
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
			expiresAt: new Date("2026-04-01T00:00:00.000Z"),
		};
		const repo = createStubRepo({
			findQuizResultById: vi.fn(async () => stored),
		});
		const service = new QuizService(repo);
		try {
			await service.getSharedResult(
				"expired-result-id",
				"bs",
				new Date("2026-04-02T00:00:00.000Z"),
			);
			expect.unreachable("Expected expired quiz result to throw");
		} catch (err) {
			expect(err).toBeInstanceOf(AppError);
			expect((err as AppError).statusCode).toBe(410);
			expect((err as AppError).code).toBe("quiz_result_expired");
		}
	});
});

describe("quizRoutes auth and caching boundaries", () => {
	async function buildTestApp(principalUserId: string | null) {
		const app = Fastify({ logger: false });
		app.setValidatorCompiler(validatorCompiler);
		app.setSerializerCompiler(serializerCompiler);
		await app.register(errorHandlerPlugin);

		const createdAt = new Date("2026-12-26T10:00:00.000Z");
		const expiresAt = new Date("2027-03-26T10:00:00.000Z");
		const stored: StoredQuizResult = {
			id: "AbCdEfGhIjKlMnOp",
			r: 75,
			i: 100,
			a: 25,
			s: 10,
			e: 20,
			c: 50,
			hollandCode: "IRC",
			subjects: ["informatics"],
			institutionType: "any",
			language: "any",
			budget: 7000,
			quizVersion: 1,
			createdAt,
			expiresAt,
		};

		app.decorate("prisma", {
			quizResult: {
				create: vi.fn(async () => stored),
				findUnique: vi.fn(async ({ where }: { where: { id: string } }) =>
					where.id === stored.id ? stored : null,
				),
			},
			$queryRaw: vi.fn(async () => [sampleCandidate]),
		} as unknown as typeof app.prisma);

		app.decorate("requireAuth", async (req) => {
			if (!principalUserId) throw new UnauthorizedError();
			req.principal = {
				userId: principalUserId,
				role: "user",
				status: "active",
				emailVerified: true,
				isDeactivated: false,
			};
		});

		await app.register(quizRoutes, { prefix: "/api/quiz" });
		await app.ready();
		return app;
	}

	it("rejects guest POST /api/quiz/results with 401", async () => {
		const app = await buildTestApp(null);
		const response = await app.inject({
			method: "POST",
			url: "/api/quiz/results",
			payload: {
				scores: { r: 75, i: 100, a: 25, s: 10, e: 20, c: 50 },
				preferences: {
					subjects: ["informatics"],
					institutionType: "any",
					language: "any",
					budget: 7000,
				},
			},
		});
		expect(response.statusCode).toBe(401);
		await app.close();
	});

	it("allows authenticated POST /api/quiz/results and public GET /api/quiz/results/:id", async () => {
		const app = await buildTestApp("50000000-0000-4000-8000-000000000001");
		const created = await app.inject({
			method: "POST",
			url: "/api/quiz/results",
			payload: {
				scores: { r: 75, i: 100, a: 25, s: 10, e: 20, c: 50 },
				preferences: {
					subjects: ["informatics"],
					institutionType: "any",
					language: "any",
					budget: 7000,
				},
			},
		});
		expect(created.statusCode).toBe(201);
		expect(created.json()).toMatchObject({
			id: "AbCdEfGhIjKlMnOp",
			hollandCode: "IRC",
		});

		const fetched = await app.inject({
			method: "GET",
			url: "/api/quiz/results/AbCdEfGhIjKlMnOp?locale=en",
		});
		expect(fetched.statusCode).toBe(200);
		expect(fetched.headers["cache-control"]).toBe("private, no-store");
		const body = fetched.json() as Record<string, unknown>;
		expect(body.id).toBe("AbCdEfGhIjKlMnOp");
		expect("userId" in body).toBe(false);
		await app.close();
	});
});
