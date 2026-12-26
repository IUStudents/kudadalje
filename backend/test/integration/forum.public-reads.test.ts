import { createHash, randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import Fastify, { type FastifyInstance } from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import {
	PRIVATE_NO_STORE_CACHE_CONTROL,
	PUBLIC_FORUM_CACHE_CONTROL,
} from "../../src/lib/public-cache.js";
import { forumRoutes } from "../../src/modules/forum/forum.routes.js";
import { authGuardsPlugin } from "../../src/plugins/auth-guards.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";
import { sessionPlugin } from "../../src/plugins/session.js";

const databaseUrl = process.env.DATABASE_URL_TEST;

function assertIsolatedTestDatabase(url: string): string {
	const parsed = new URL(url);
	const isLocalHost =
		parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
	const dbName = parsed.pathname.replace(/^\/+/, "");
	const isIsolatedName = dbName.toLowerCase().includes("test");
	if (!isLocalHost || !isIsolatedName) {
		throw new Error(
			"Forum public-read integration tests require an isolated localhost *test* database",
		);
	}
	return url;
}

function createTestPrisma(connectionString: string) {
	return new PrismaClient({
		adapter: new PrismaPg({ connectionString }),
		log: [{ emit: "event", level: "query" }],
	});
}

const sha256 = (value: string) =>
	createHash("sha256").update(value).digest("hex");

describe.skipIf(!databaseUrl)("forum split public reads and live state", () => {
	let queryCount = 0;
	let sessionLookupCount = 0;
	let prisma: ReturnType<typeof createTestPrisma>;
	let app: FastifyInstance;
	let env: ReturnType<typeof loadEnv>;

	const runId = randomUUID().slice(0, 8);
	const slugA = `forum-pub-a-${runId}`;
	const slugB = `forum-pub-b-${runId}`;
	const slugEmpty = `forum-pub-empty-${runId}`;
	const slugDraft = `forum-pub-draft-${runId}`;

	const member1Id = randomUUID();
	const member2Id = randomUUID();
	const deactivatedId = randomUUID();
	const suspendedId = randomUUID();

	const sessionsByToken = new Map<
		string,
		{
			id: string;
			userId: string;
			role: string;
			ttlS: number;
			createdAt: number;
			lastActivityAt: number;
			authToken?: string;
		}
	>();

	let uniAId: string;
	let uniBId: string;
	let uniEmptyId: string;
	let uniDraftId: string;
	let mainQuestionId: string;
	let emptyQuestionId: string;
	let lockedQuestionId: string;
	let tombstoneQuestionId: string;
	let otherUniQuestionId: string;
	let hiddenQuestionId: string;
	let equalTsQ1Id: string;
	let equalTsQ2Id: string;
	let hiddenParentReplyId: string;
	let visibleChildReplyId: string;
	let tombstoneReplyId: string;
	let otherUniReplyId: string;

	beforeAll(async () => {
		const safeUrl = assertIsolatedTestDatabase(databaseUrl ?? "");
		prisma = createTestPrisma(safeUrl);
		prisma.$on("query", () => {
			queryCount++;
		});

		env = loadEnv({
			NODE_ENV: "test",
			DATABASE_URL: safeUrl,
			REDIS_URL: "redis://127.0.0.1:6379",
			PUBLIC_FORUM_CACHE_ENABLED: "true",
		});

		app = Fastify({ logger: false });
		app.decorate("env", env);
		app.decorate("prisma", prisma);
		// Minimal redis stub; we replace app.sessions after sessionPlugin registers.
		app.decorate("redis", {} as never);
		app.setValidatorCompiler(validatorCompiler);
		app.setSerializerCompiler(serializerCompiler);

		await app.register(errorHandlerPlugin);
		await app.register(sessionPlugin);

		// Inject in-memory session store so we can assert zero Redis/session hits on /public/*
		app.sessions = {
			get: async (token: string) => {
				sessionLookupCount++;
				return sessionsByToken.get(token) ?? null;
			},
			revoke: async (token: string) => {
				sessionsByToken.delete(token);
			},
		} as unknown as typeof app.sessions;

		await app.register(authGuardsPlugin);
		app.addHook("onRequest", (request, reply, done) => {
			if (request.headers["x-test-set-cookie"])
				reply.setCookie("test", "value");
			done();
		});
		await app.register(forumRoutes, { prefix: "/api/forum" });
		await app.ready();

		await prisma.locale.createMany({
			data: [
				{ code: "bs", name: "Bosanski", sortOrder: 1 },
				{ code: "en", name: "English", sortOrder: 2 },
			],
			skipDuplicates: true,
		});

		const createUser = (
			id: string,
			tag: string,
			overrides: {
				role?: string;
				status?: string;
				isDeactivated?: boolean;
			} = {},
		) =>
			prisma.user.create({
				data: {
					id,
					username: `fpub_${runId}_${tag}`,
					email: `fpub_${runId}_${tag}@example.test`,
					firstName: `First${tag}`,
					lastName: `Last${tag}`,
					displayName: `First${tag} Last${tag}`,
					role: overrides.role ?? "student",
					status: overrides.status ?? "active",
					isDeactivated: overrides.isDeactivated ?? false,
				},
			});

		await Promise.all([
			createUser(member1Id, "m1", { role: "student" }),
			createUser(member2Id, "m2", { role: "alumni" }),
			createUser(deactivatedId, "deact", {
				status: "deactivated",
				isDeactivated: true,
			}),
			createUser(suspendedId, "susp", { status: "suspended" }),
		]);

		const nowSec = Math.floor(Date.now() / 1000);
		sessionsByToken.set("tok-m1", {
			id: "s-m1",
			userId: member1Id,
			role: "student",
			ttlS: 3600,
			createdAt: nowSec,
			lastActivityAt: nowSec,
		});
		sessionsByToken.set("tok-m2", {
			id: "s-m2",
			userId: member2Id,
			role: "alumni",
			ttlS: 3600,
			createdAt: nowSec,
			lastActivityAt: nowSec,
		});
		sessionsByToken.set("tok-susp", {
			id: "s-susp",
			userId: suspendedId,
			role: "student",
			ttlS: 3600,
			createdAt: nowSec,
			lastActivityAt: nowSec,
		});

		const mkUni = (code: string, slug: string, status: string) =>
			prisma.university.create({
				data: {
					code,
					slug,
					sector: "public",
					status,
					address: "Sarajevo",
					latitude: 43.85,
					longitude: 18.41,
					logoUrl: `https://example.test/${slug}/logo`,
					backdropUrl: `https://example.test/${slug}/bg`,
					websiteUrl: `https://example.test/${slug}`,
				},
			});

		const [uA, uB, uEmpty, uDraft] = await Promise.all([
			mkUni(`FPA${runId}`, slugA, "published"),
			mkUni(`FPB${runId}`, slugB, "published"),
			mkUni(`FPE${runId}`, slugEmpty, "published"),
			mkUni(`FPD${runId}`, slugDraft, "draft"),
		]);
		uniAId = uA.id;
		uniBId = uB.id;
		uniEmptyId = uEmpty.id;
		uniDraftId = uDraft.id;

		// 18 standard questions (>20 total on uniA once special ones added)
		const baseTime = new Date("2026-12-01T10:00:00.000Z").getTime();
		for (let i = 0; i < 18; i++) {
			await prisma.question.create({
				data: {
					universityId: uniAId,
					authorId: i === 0 ? deactivatedId : member1Id,
					title: `Pitanje ${i} (${runId})`,
					body: `Originalni tekst pitanja ${i}`,
					createdAt: new Date(baseTime + i * 1000),
				},
			});
		}

		// Equal timestamps pair to verify deterministic ID DESC tie-breaker
		const tiedTime = new Date("2026-12-02T12:00:00.000Z");
		equalTsQ1Id = "00000000-0000-4000-8000-000000000001";
		equalTsQ2Id = "00000000-0000-4000-8000-000000000002";
		// Avoid collisions by generating two ordered UUIDs with random prefix
		const randPrefix = randomUUID().slice(0, 8);
		equalTsQ1Id = `${randPrefix}-0000-4000-8000-000000000001`;
		equalTsQ2Id = `${randPrefix}-0000-4000-8000-000000000002`;
		await prisma.question.createMany({
			data: [
				{
					id: equalTsQ1Id,
					universityId: uniAId,
					authorId: member1Id,
					title: "Tied 1",
					body: "Body 1",
					createdAt: tiedTime,
				},
				{
					id: equalTsQ2Id,
					universityId: uniAId,
					authorId: member2Id,
					title: "Tied 2",
					body: "Body 2",
					createdAt: tiedTime,
				},
			],
		});

		// Main question with replies, votes, nested hidden parent + visible child
		const mainQ = await prisma.question.create({
			data: {
				universityId: uniAId,
				authorId: member1Id,
				title: "Main thread",
				body: "Main body verbatim",
				createdAt: new Date("2026-12-03T12:00:00.000Z"),
			},
		});
		mainQuestionId = mainQ.id;

		// Empty readable question
		const emptyQ = await prisma.question.create({
			data: {
				universityId: uniAId,
				authorId: member2Id,
				title: "Empty thread",
				body: "",
				createdAt: new Date("2026-12-03T11:00:00.000Z"),
			},
		});
		emptyQuestionId = emptyQ.id;

		// Locked question
		const lockedQ = await prisma.question.create({
			data: {
				universityId: uniAId,
				authorId: member1Id,
				title: "Locked thread",
				body: "Locked body",
				lockedAt: new Date("2026-12-03T13:00:00.000Z"),
				createdAt: new Date("2026-12-03T12:30:00.000Z"),
			},
		});
		lockedQuestionId = lockedQ.id;

		// Hidden question (must not appear in F or discussion-state)
		const hiddenQ = await prisma.question.create({
			data: {
				universityId: uniAId,
				authorId: member1Id,
				title: "Hidden secret",
				body: "Hidden body",
				status: "hidden",
			},
		});
		hiddenQuestionId = hiddenQ.id;

		// Closed tombstone question (deletedAt + lockedAt + visible reply)
		const tombQ = await prisma.question.create({
			data: {
				universityId: uniAId,
				authorId: null,
				title: "",
				body: "",
				deletedAt: new Date("2026-12-04T09:00:00.000Z"),
				lockedAt: new Date("2026-12-04T09:00:00.000Z"),
				createdAt: new Date("2026-12-04T08:00:00.000Z"),
			},
		});
		tombstoneQuestionId = tombQ.id;
		const tombReply = await prisma.reply.create({
			data: {
				questionId: tombstoneQuestionId,
				authorId: member2Id,
				body: "Surviving reply on tombstone",
				depth: 0,
			},
		});
		tombstoneReplyId = tombReply.id;

		// Other university question + reply
		const otherQ = await prisma.question.create({
			data: {
				universityId: uniBId,
				authorId: member2Id,
				title: "Uni B private question",
				body: "Uni B body",
			},
		});
		otherUniQuestionId = otherQ.id;
		const otherR = await prisma.reply.create({
			data: {
				questionId: otherUniQuestionId,
				authorId: member1Id,
				body: "Uni B reply",
				depth: 0,
			},
		});
		otherUniReplyId = otherR.id;

		// Hidden parent + visible child on mainQuestionId
		const hiddenParent = await prisma.reply.create({
			data: {
				questionId: mainQuestionId,
				authorId: deactivatedId,
				body: "Hidden parent text",
				status: "hidden",
				depth: 0,
				createdAt: new Date("2026-12-03T12:05:00.000Z"),
			},
		});
		hiddenParentReplyId = hiddenParent.id;

		const visibleChild = await prisma.reply.create({
			data: {
				questionId: mainQuestionId,
				parentId: hiddenParentReplyId,
				authorId: member2Id,
				body: "Visible child of hidden parent",
				status: "visible",
				depth: 1,
				createdAt: new Date("2026-12-03T12:06:00.000Z"),
			},
		});
		visibleChildReplyId = visibleChild.id;

		// Votes: member2 upvotes mainQuestion, member1 downvotes visibleChild
		await prisma.questionVote.create({
			data: { questionId: mainQuestionId, userId: member2Id, voteValue: 1 },
		});
		await prisma.replyVote.create({
			data: {
				replyId: visibleChildReplyId,
				userId: member1Id,
				voteValue: -1,
			},
		});
	});

	afterAll(async () => {
		if (prisma) {
			await prisma.question.deleteMany({
				where: {
					universityId: { in: [uniAId, uniBId, uniEmptyId, uniDraftId] },
				},
			});
			await prisma.university.deleteMany({
				where: { id: { in: [uniAId, uniBId, uniEmptyId, uniDraftId] } },
			});
			await prisma.user.deleteMany({
				where: {
					id: { in: [member1Id, member2Id, deactivatedId, suspendedId] },
				},
			});
			await prisma.$disconnect();
		}
		if (app) await app.close();
	});

	it("serves identical viewer-free public feeds and replies across guest, opposing members, and suspended cookies", async () => {
		sessionLookupCount = 0;
		const t0 = performance.now();
		queryCount = 0;
		const guestFeed = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
		});
		const feedDurationMs = Math.round((performance.now() - t0) * 100) / 100;
		const feedQueries = queryCount;
		const feedBytes = Buffer.byteLength(guestFeed.body, "utf8");

		const m1Feed = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
			headers: { cookie: "sid=tok-m1; kd_locale=bs" },
		});
		const m2Feed = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
			headers: { cookie: "sid=tok-m2; kd_locale=en" },
		});
		const suspFeed = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
			headers: { cookie: "sid=tok-susp; kd_locale=en" },
		});

		expect(sessionLookupCount).toBe(0);
		for (const res of [guestFeed, m1Feed, m2Feed, suspFeed]) {
			expect(res.statusCode).toBe(200);
			expect(res.headers["cache-control"]).toBe(PUBLIC_FORUM_CACHE_CONTROL);
			expect(res.headers["set-cookie"]).toBeUndefined();
			expect(res.body).toBe(guestFeed.body);
		}

		const parsedFeed = guestFeed.json();
		expect(parsedFeed.universitySlug).toBe(slugA);
		// 18 standard + 2 tied + main + empty + locked = 23 visible non-deleted questions
		expect(parsedFeed.items).toHaveLength(23);
		expect(feedQueries).toBeLessThanOrEqual(2);
		expect(feedBytes).toBeGreaterThan(0);
		expect(feedDurationMs).toBeGreaterThanOrEqual(0);

		// Exact allowlist on every public question item (no author, score, viewerVote, replyCount, etc.)
		expect(Object.keys(parsedFeed.items[0]).sort()).toEqual(
			["body", "createdAt", "editedAt", "id", "revision", "title"].sort(),
		);
		// Hidden & deleted tombstone excluded from F(slug)
		const ids = parsedFeed.items.map((x: { id: string }) => x.id);
		expect(ids).not.toContain(hiddenQuestionId);
		expect(ids).not.toContain(tombstoneQuestionId);
		// Deterministic tie-breaker: equalTsQ2Id > equalTsQ1Id DESC
		expect(ids.indexOf(equalTsQ2Id)).toBeLessThan(ids.indexOf(equalTsQ1Id));

		// Public replies: identical across viewers, preserves visible child of hidden parent
		const guestReplies = await app.inject({
			url: `/api/forum/public/questions/${mainQuestionId}/replies`,
		});
		const m1Replies = await app.inject({
			url: `/api/forum/public/questions/${mainQuestionId}/replies`,
			headers: { cookie: "sid=tok-m1; kd_locale=bs" },
		});
		const m2Replies = await app.inject({
			url: `/api/forum/public/questions/${mainQuestionId}/replies`,
			headers: { cookie: "sid=tok-m2; kd_locale=en" },
		});
		expect(sessionLookupCount).toBe(0);
		for (const res of [guestReplies, m1Replies, m2Replies]) {
			expect(res.statusCode).toBe(200);
			expect(res.headers["cache-control"]).toBe(PUBLIC_FORUM_CACHE_CONTROL);
			expect(res.headers["set-cookie"]).toBeUndefined();
			expect(res.body).toBe(guestReplies.body);
		}
		const repliesBody = guestReplies.json();
		expect(repliesBody.questionId).toBe(mainQuestionId);
		expect(repliesBody.items).toHaveLength(1);
		expect(repliesBody.items[0]).toMatchObject({
			id: visibleChildReplyId,
			parentId: hiddenParentReplyId,
			depth: 1,
			body: "Visible child of hidden parent",
		});
		expect(Object.keys(repliesBody.items[0]).sort()).toEqual(
			["body", "createdAt", "depth", "id", "parentId", "questionId"].sort(),
		);

		// Tombstone replies remain publicly readable while replyCount > 0
		const tombReplies = await app.inject({
			url: `/api/forum/public/questions/${tombstoneQuestionId}/replies`,
		});
		expect(tombReplies.statusCode).toBe(200);
		expect(tombReplies.json().items.map((r: { id: string }) => r.id)).toEqual([
			tombstoneReplyId,
		]);

		// Empty published university & empty readable question return 200 with []
		const emptyFeed = await app.inject({
			url: `/api/forum/public/universities/${slugEmpty}/questions`,
		});
		expect(emptyFeed.statusCode).toBe(200);
		expect(emptyFeed.json()).toEqual({ universitySlug: slugEmpty, items: [] });

		const emptyThread = await app.inject({
			url: `/api/forum/public/questions/${emptyQuestionId}/replies`,
		});
		expect(emptyThread.statusCode).toBe(200);
		expect(emptyThread.json()).toEqual({
			questionId: emptyQuestionId,
			items: [],
		});
	});

	it("keeps F(U) bytes invariant when adding a reply or removing the last tombstone reply", async () => {
		const feedBefore = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
		});
		const digestBefore = sha256(feedBefore.body);

		// Add a reply to mainQuestionId
		const addedReply = await prisma.reply.create({
			data: {
				questionId: mainQuestionId,
				authorId: member1Id,
				body: "New reply must change R only, not F",
				depth: 0,
			},
		});

		const feedAfterReply = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
		});
		expect(sha256(feedAfterReply.body)).toBe(digestBefore);

		const repliesAfterAdd = await app.inject({
			url: `/api/forum/public/questions/${mainQuestionId}/replies`,
		});
		expect(
			repliesAfterAdd.json().items.map((r: { id: string }) => r.id),
		).toContain(addedReply.id);

		// Verify live state reflects the updated trigger-maintained replyCount = 2
		const stateAfterReply = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			payload: {
				questionIds: [mainQuestionId],
				replyIds: [addedReply.id],
				includeNotices: true,
			},
		});
		expect(stateAfterReply.statusCode).toBe(200);
		expect(stateAfterReply.json().questions[mainQuestionId].replyCount).toBe(2);
		expect(
			stateAfterReply.json().notices.map((n: { id: string }) => n.id),
		).toContain(tombstoneQuestionId);

		// Hide the final visible reply on the tombstone -> trigger drops replyCount to 0
		await prisma.reply.update({
			where: { id: tombstoneReplyId },
			data: { status: "hidden" },
		});

		// F(U) bytes STILL unchanged; notice disappears via live state; R(tombstone) returns 404 no-store
		const feedAfterLastReply = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
		});
		expect(sha256(feedAfterLastReply.body)).toBe(digestBefore);

		const stateAfterLastReply = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			payload: { includeNotices: true },
		});
		expect(stateAfterLastReply.statusCode).toBe(200);
		expect(
			stateAfterLastReply.json().notices.map((n: { id: string }) => n.id),
		).not.toContain(tombstoneQuestionId);

		const goneReplies = await app.inject({
			url: `/api/forum/public/questions/${tombstoneQuestionId}/replies`,
		});
		expect(goneReplies.statusCode).toBe(404);
		expect(goneReplies.headers["cache-control"]).toBe(
			PRIVATE_NO_STORE_CACHE_CONTROL,
		);
	});

	it("isolates private discussion-state per viewer, university, and visibility without text bodies", async () => {
		const payload = {
			questionIds: [
				mainQuestionId,
				mainQuestionId, // duplicate deduplicated
				lockedQuestionId,
				hiddenQuestionId,
				tombstoneQuestionId,
				otherUniQuestionId,
			],
			replyIds: [visibleChildReplyId, hiddenParentReplyId, otherUniReplyId],
			includeNotices: false,
		};

		const guestState = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			payload,
		});
		const m1State = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			headers: { cookie: "sid=tok-m1" },
			payload,
		});
		const m2State = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			headers: { cookie: "sid=tok-m2" },
			payload,
		});
		// Suspended member fails closed with 401 on private discussion-state
		const suspState = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			headers: { cookie: "sid=tok-susp" },
			payload,
		});

		expect(suspState.statusCode).toBe(401);
		expect(suspState.headers["cache-control"]).toBe(
			PRIVATE_NO_STORE_CACHE_CONTROL,
		);

		for (const res of [guestState, m1State, m2State]) {
			expect(res.statusCode).toBe(200);
			expect(res.headers["cache-control"]).toBe(PRIVATE_NO_STORE_CACHE_CONTROL);
			const body = res.json();
			// Other university, hidden, and deleted tombstone omitted
			expect(Object.keys(body.questions).sort()).toEqual(
				[lockedQuestionId, mainQuestionId].sort(),
			);
			expect(Object.keys(body.replies)).toEqual([visibleChildReplyId]);
			// No text bodies anywhere in private live state
			expect(res.body).not.toContain("Main body verbatim");
			expect(res.body).not.toContain("Visible child of hidden parent");
		}

		// Guest permissions & votes
		expect(guestState.json().questions[mainQuestionId]).toMatchObject({
			viewerVote: null,
			canEdit: false,
			canDelete: false,
			canReply: false,
			canVote: false,
		});
		expect(guestState.json().replies[visibleChildReplyId]).toMatchObject({
			viewerVote: null,
			canReply: false,
			canVote: false,
			canDelete: false,
		});

		// Member 1 owns mainQuestionId, downvoted visibleChildReplyId
		expect(m1State.json().questions[mainQuestionId]).toMatchObject({
			viewerVote: null,
			score: 1,
			canEdit: true,
			canDelete: true,
			canReply: true,
			canVote: false,
		});
		expect(m1State.json().questions[lockedQuestionId]).toMatchObject({
			canEdit: false,
			canDelete: false,
			canReply: false,
			canVote: false,
		});
		expect(m1State.json().replies[visibleChildReplyId]).toMatchObject({
			viewerVote: -1,
			score: -1,
			canReply: true,
			canVote: true,
			canDelete: false,
		});

		// Member 2 upvoted mainQuestionId, owns visibleChildReplyId
		expect(m2State.json().questions[mainQuestionId]).toMatchObject({
			viewerVote: 1,
			score: 1,
			canEdit: false,
			canDelete: false,
			canReply: true,
			canVote: true,
		});
		expect(m2State.json().replies[visibleChildReplyId]).toMatchObject({
			viewerVote: null,
			score: -1,
			canReply: true,
			canVote: false,
			canDelete: true,
		});

		// Deactivated author projected as nulls
		const deactQ = await prisma.question.findFirstOrThrow({
			where: { universityId: uniAId, authorId: deactivatedId },
			select: { id: true },
		});
		const deactState = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			payload: { questionIds: [deactQ.id] },
		});
		expect(deactState.json().questions[deactQ.id].author).toEqual({
			id: null,
			role: null,
			username: null,
			displayName: null,
		});

		// Batch over limit (>100 combined) rejected with 400
		const tooMany = await app.inject({
			method: "POST",
			url: `/api/forum/universities/${slugA}/discussion-state`,
			payload: {
				questionIds: Array.from({ length: 60 }, () => randomUUID()),
				replyIds: Array.from({ length: 41 }, () => randomUUID()),
			},
		});
		expect(tooMany.statusCode).toBe(400);
		expect(tooMany.headers["cache-control"]).toBe(
			PRIVATE_NO_STORE_CACHE_CONTROL,
		);
	});

	it("enforces cache gate, strict queries, 404 safety, and preserves legacy private forum routes", async () => {
		// Reject unknown/variant/empty-key query params on public GETs
		for (const badUrl of [
			`/api/forum/public/universities/${slugA}/questions?page=1`,
			`/api/forum/public/universities/${slugA}/questions?locale=en`,
			`/api/forum/public/universities/${slugA}/questions?=1`,
			`/api/forum/public/questions/${mainQuestionId}/replies?sort=recent`,
		]) {
			const res = await app.inject({ url: badUrl });
			expect(res.statusCode).toBe(400);
			expect(res.headers["cache-control"]).toBe(PRIVATE_NO_STORE_CACHE_CONTROL);
		}

		// Canonical HEAD receives public cache headers when enabled
		const headFeed = await app.inject({
			method: "HEAD",
			url: `/api/forum/public/universities/${slugA}/questions`,
		});
		expect(headFeed.statusCode).toBe(200);
		expect(headFeed.headers["cache-control"]).toBe(PUBLIC_FORUM_CACHE_CONTROL);

		// Unavailable university / question -> 404 private, no-store
		for (const notFoundUrl of [
			`/api/forum/public/universities/${slugDraft}/questions`,
			`/api/forum/public/universities/unknown-${runId}/questions`,
			`/api/forum/public/questions/${hiddenQuestionId}/replies`,
			`/api/forum/public/questions/${randomUUID()}/replies`,
		]) {
			const res = await app.inject({ url: notFoundUrl });
			expect(res.statusCode).toBe(404);
			expect(res.headers["cache-control"]).toBe(PRIVATE_NO_STORE_CACHE_CONTROL);
		}

		// Set-Cookie downgrades public response to private, no-store
		const withCookie = await app.inject({
			url: `/api/forum/public/universities/${slugA}/questions`,
			headers: { "x-test-set-cookie": "1" },
		});
		expect(withCookie.statusCode).toBe(200);
		expect(withCookie.headers["set-cookie"]).toBeDefined();
		expect(withCookie.headers["cache-control"]).toBe(
			PRIVATE_NO_STORE_CACHE_CONTROL,
		);

		// Disabled gate -> private, no-store
		env.PUBLIC_FORUM_CACHE_ENABLED = "false";
		try {
			const offFeed = await app.inject({
				url: `/api/forum/public/universities/${slugA}/questions`,
			});
			expect(offFeed.statusCode).toBe(200);
			expect(offFeed.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);
		} finally {
			env.PUBLIC_FORUM_CACHE_ENABLED = "true";
		}

		// Legacy private routes remain private, no-store and functional
		const legacyList = await app.inject({
			url: `/api/forum/universities/${slugA}/questions?page=1&pageSize=5`,
			headers: { cookie: "sid=tok-m2" },
		});
		expect(legacyList.statusCode).toBe(200);
		expect(legacyList.headers["cache-control"]).toBe(
			PRIVATE_NO_STORE_CACHE_CONTROL,
		);
		expect(legacyList.json().items).toHaveLength(5);

		const legacyOne = await app.inject({
			url: `/api/forum/questions/${mainQuestionId}`,
			headers: { cookie: "sid=tok-m2" },
		});
		expect(legacyOne.statusCode).toBe(200);
		expect(legacyOne.headers["cache-control"]).toBe(
			PRIVATE_NO_STORE_CACHE_CONTROL,
		);
		expect(legacyOne.json().viewerVote).toBe(1);
	});
});
