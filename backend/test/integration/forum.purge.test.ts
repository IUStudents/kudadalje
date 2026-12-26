import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import Fastify, { type FastifyInstance } from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import {
	buildForumPurgeUrl,
	CloudflareCachePurgeProvider,
} from "../../src/lib/cloudflare-purge.js";
import { PRIVATE_NO_STORE_CACHE_CONTROL } from "../../src/lib/public-cache.js";
import {
	enqueueForumCachePurges,
	ForumCachePurgeCoordinator,
	type PurgeAlert,
} from "../../src/modules/forum/forum.purge-outbox.js";
import { forumRoutes } from "../../src/modules/forum/forum.routes.js";
import { authGuardsPlugin } from "../../src/plugins/auth-guards.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";
import { sessionPlugin } from "../../src/plugins/session.js";

const databaseUrl = process.env.DATABASE_URL_TEST;
const TEST_ORIGIN = "https://staging.kudadalje.info";
const TEST_ZONE_ID = "0123456789abcdef0123456789abcdef";
const TEST_TOKEN = "cf_test_purge_token_secret_do_not_log_12345";

function assertIsolatedTestDatabase(url: string): string {
	const parsed = new URL(url);
	const isLocalHost =
		parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
	const dbName = parsed.pathname.replace(/^\/+/, "");
	if (!isLocalHost || !dbName.toLowerCase().includes("test")) {
		throw new Error(
			"Forum purge integration tests require an isolated localhost *test* database",
		);
	}
	return url;
}

interface RecordedFetchCall {
	url: string;
	method: string;
	authHeader: string | null;
	body: Record<string, unknown>;
}

type FakeFetchBehavior = (
	call: RecordedFetchCall,
	callIndex: number,
	init?: RequestInit,
) => Promise<Response>;

const okCloudflareResponse = () =>
	new Response(JSON.stringify({ success: true, errors: [] }), {
		status: 200,
		headers: { "content-type": "application/json" },
	});

describe.skipIf(!databaseUrl)(
	"forum transactional purge outbox and exact invalidation",
	() => {
		let prisma: PrismaClient;
		let app: FastifyInstance;
		let coordinator: ForumCachePurgeCoordinator;
		let recordedCalls: RecordedFetchCall[] = [];
		let alerts: PurgeAlert[] = [];
		let fetchBehavior: FakeFetchBehavior = async () => okCloudflareResponse();

		const runId = randomUUID().slice(0, 8);
		const slugA = `purge-a-${runId}`;
		const slugB = `purge-b-${runId}`;

		const author1Id = randomUUID();
		const author2Id = randomUUID();
		const moderatorId = randomUUID();

		const sessionsByToken = new Map<
			string,
			{
				id: string;
				userId: string;
				role: string;
				ttlS: number;
				createdAt: number;
				lastActivityAt: number;
			}
		>();

		let uniAId: string;
		let uniBId: string;

		const fakeFetch: typeof fetch = async (input, init) => {
			const url = typeof input === "string" ? input : input.toString();
			const headers = new Headers(init?.headers);
			const body = JSON.parse(String(init?.body ?? "{}")) as Record<
				string,
				unknown
			>;
			const call: RecordedFetchCall = {
				url,
				method: init?.method ?? "GET",
				authHeader: headers.get("authorization"),
				body,
			};
			const index = recordedCalls.length;
			recordedCalls.push(call);
			return fetchBehavior(call, index, init);
		};

		const feedUrl = (slug: string) =>
			`${TEST_ORIGIN}/api/forum/public/universities/${slug}/questions`;
		const repliesUrl = (questionId: string) =>
			`${TEST_ORIGIN}/api/forum/public/questions/${questionId}/replies`;
		const expectedCfEndpoint = `https://api.cloudflare.com/client/v4/zones/${TEST_ZONE_ID}/purge_cache`;

		const expectExactPurgeCalls = (expectedUrls: string[]) => {
			expect(recordedCalls).toHaveLength(expectedUrls.length);
			for (let i = 0; i < expectedUrls.length; i++) {
				const call = recordedCalls[i];
				expect(call?.method).toBe("POST");
				expect(call?.url).toBe(expectedCfEndpoint);
				expect(call?.authHeader).toBe(`Bearer ${TEST_TOKEN}`);
				expect(Object.keys(call?.body ?? {})).toEqual(["files"]);
				expect(call?.body.files).toEqual([expectedUrls[i]]);
			}
		};

		beforeAll(async () => {
			const safeUrl = assertIsolatedTestDatabase(databaseUrl ?? "");
			prisma = new PrismaClient({
				adapter: new PrismaPg({ connectionString: safeUrl }),
			});

			const env = loadEnv({
				NODE_ENV: "test",
				DATABASE_URL: safeUrl,
				REDIS_URL: "redis://127.0.0.1:6379",
				PUBLIC_FORUM_CACHE_ENABLED: "true",
				PUBLIC_API_ORIGIN: TEST_ORIGIN,
				CLOUDFLARE_ZONE_ID: TEST_ZONE_ID,
				CLOUDFLARE_CACHE_PURGE_TOKEN: TEST_TOKEN,
			});

			const provider = new CloudflareCachePurgeProvider({
				publicApiOrigin: TEST_ORIGIN,
				zoneId: TEST_ZONE_ID,
				apiToken: TEST_TOKEN,
				timeoutMs: 1_000,
				fetchFn: fakeFetch,
			});

			coordinator = new ForumCachePurgeCoordinator({
				prisma,
				publicApiOrigin: TEST_ORIGIN,
				provider,
				enqueueEnabled: true,
				deliveryEnabled: true,
				maxAttempts: 3,
				baseBackoffMs: 25,
				maxBackoffMs: 200,
				immediateTimeoutMs: 1_500,
				backlogAlertThreshold: 2,
				onAlert: (alert) => alerts.push(alert),
			});

			app = Fastify({ logger: false });
			app.decorate("env", env);
			app.decorate("prisma", prisma);
			app.decorate("redis", {} as never);
			app.decorate("forumPurge", coordinator);
			app.addHook("onClose", async () => {
				await coordinator.stop();
			});
			app.setValidatorCompiler(validatorCompiler);
			app.setSerializerCompiler(serializerCompiler);

			await app.register(errorHandlerPlugin);
			await app.register(sessionPlugin);
			app.sessions = {
				get: async (token: string) => sessionsByToken.get(token) ?? null,
				revoke: async (token: string) => {
					sessionsByToken.delete(token);
				},
			} as unknown as typeof app.sessions;
			await app.register(authGuardsPlugin);
			await app.register(forumRoutes, { prefix: "/api/forum" });
			await app.ready();

			await prisma.locale.createMany({
				data: [
					{ code: "bs", name: "Bosanski", sortOrder: 1 },
					{ code: "en", name: "English", sortOrder: 2 },
				],
				skipDuplicates: true,
			});

			const createUser = (id: string, tag: string, role: string) =>
				prisma.user.create({
					data: {
						id,
						username: `purge_${runId}_${tag}`,
						email: `purge_${runId}_${tag}@example.test`,
						firstName: `Purge${tag}`,
						lastName: "User",
						displayName: `Purge${tag} User`,
						role,
						status: "active",
					},
				});

			await Promise.all([
				createUser(author1Id, "a1", "student"),
				createUser(author2Id, "a2", "alumni"),
				createUser(moderatorId, "mod", "moderator"),
			]);

			const nowSec = Math.floor(Date.now() / 1000);
			sessionsByToken.set("tok-a1", {
				id: "sp-a1",
				userId: author1Id,
				role: "student",
				ttlS: 3600,
				createdAt: nowSec,
				lastActivityAt: nowSec,
			});
			sessionsByToken.set("tok-a2", {
				id: "sp-a2",
				userId: author2Id,
				role: "alumni",
				ttlS: 3600,
				createdAt: nowSec,
				lastActivityAt: nowSec,
			});
			sessionsByToken.set("tok-mod", {
				id: "sp-mod",
				userId: moderatorId,
				role: "moderator",
				ttlS: 3600,
				createdAt: nowSec,
				lastActivityAt: nowSec,
			});

			const mkUni = (code: string, uniSlug: string) =>
				prisma.university.create({
					data: {
						code,
						slug: uniSlug,
						sector: "public",
						status: "published",
						address: "Sarajevo",
						latitude: 43.85,
						longitude: 18.41,
						logoUrl: `https://example.test/${uniSlug}/logo`,
						backdropUrl: `https://example.test/${uniSlug}/bg`,
						websiteUrl: `https://example.test/${uniSlug}`,
					},
				});

			const [uA, uB] = await Promise.all([
				mkUni(`PA${runId}`, slugA),
				mkUni(`PB${runId}`, slugB),
			]);
			uniAId = uA.id;
			uniBId = uB.id;
		});

		beforeEach(async () => {
			recordedCalls = [];
			alerts = [];
			fetchBehavior = async () => okCloudflareResponse();
			await prisma.forumCachePurgeEvent.deleteMany({});
		});

		afterAll(async () => {
			if (prisma) {
				await prisma.forumCachePurgeEvent.deleteMany({});
				await prisma.question.deleteMany({
					where: { universityId: { in: [uniAId, uniBId] } },
				});
				await prisma.university.deleteMany({
					where: { id: { in: [uniAId, uniBId] } },
				});
				await prisma.user.deleteMany({
					where: { id: { in: [author1Id, author2Id, moderatorId] } },
				});
				await prisma.$disconnect();
			}
			if (app) await app.close();
		});

		it("enforces the exact write-to-purge matrix across two universities, two questions, nested replies, votes, reports, and moderation", async () => {
			// 1. Create Q1 on Uni A -> F(slugA) only
			const qA1Res = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slugA}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Uni A Q1", body: "Body A1" },
			});
			expect(qA1Res.statusCode).toBe(201);
			expect(qA1Res.headers["x-cache-refresh"]).toBeUndefined();
			expect(qA1Res.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);
			const qA1Id = qA1Res.json().id as string;
			expectExactPurgeCalls([feedUrl(slugA)]);

			// Create Q2 on Uni A and Q1 on Uni B
			recordedCalls = [];
			const qA2Res = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slugA}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Uni A Q2", body: "Body A2" },
			});
			const qA2Id = qA2Res.json().id as string;
			const qB1Res = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slugB}/questions`,
				headers: { cookie: "sid=tok-a2" },
				payload: { title: "Uni B Q1", body: "Body B1" },
			});
			const qB1Id = qB1Res.json().id as string;
			expectExactPurgeCalls([feedUrl(slugA), feedUrl(slugB)]);

			// 2. Changed PATCH -> F(slugA) only
			recordedCalls = [];
			const patchChanged = await app.inject({
				method: "PATCH",
				url: `/api/forum/questions/${qA1Id}`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Uni A Q1 edited", body: "Body A1", revision: 1 },
			});
			expect(patchChanged.statusCode).toBe(200);
			expectExactPurgeCalls([feedUrl(slugA)]);

			// 3. No-op PATCH, stale revision, and unauthorized PATCH -> 0 purges
			recordedCalls = [];
			const outboxBeforeNoops = await prisma.forumCachePurgeEvent.count();
			const patchNoop = await app.inject({
				method: "PATCH",
				url: `/api/forum/questions/${qA1Id}`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Uni A Q1 edited", body: "Body A1", revision: 2 },
			});
			expect(patchNoop.statusCode).toBe(200);
			const patchStale = await app.inject({
				method: "PATCH",
				url: `/api/forum/questions/${qA1Id}`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Stale", body: "Body", revision: 1 },
			});
			expect(patchStale.statusCode).toBe(409);
			const patchForbidden = await app.inject({
				method: "PATCH",
				url: `/api/forum/questions/${qA1Id}`,
				headers: { cookie: "sid=tok-a2" },
				payload: { title: "Hijack", body: "Body", revision: 2 },
			});
			expect(patchForbidden.statusCode).toBe(403);
			expect(recordedCalls).toHaveLength(0);
			expect(await prisma.forumCachePurgeEvent.count()).toBe(outboxBeforeNoops);

			// 4. Direct reply + nested reply -> ONLY R(rootQuestionId), never parentId or F(slugA)
			recordedCalls = [];
			const r1Res = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${qA1Id}/replies`,
				headers: { cookie: "sid=tok-a1" },
				payload: { body: "Direct reply" },
			});
			expect(r1Res.statusCode).toBe(201);
			const r1Id = r1Res.json().id as string;

			const rChildRes = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${qA1Id}/replies`,
				headers: { cookie: "sid=tok-a2" },
				payload: { body: "Nested child reply", parentId: r1Id },
			});
			expect(rChildRes.statusCode).toBe(201);
			const rChildId = rChildRes.json().id as string;
			expectExactPurgeCalls([repliesUrl(qA1Id), repliesUrl(qA1Id)]);

			// Add reply on qA2 to confirm author-deleting qA2 purges F(slugA) ONLY, not R(qA2)
			const rA2Res = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${qA2Id}/replies`,
				headers: { cookie: "sid=tok-a2" },
				payload: { body: "Reply on Q2" },
			});
			expect(rA2Res.statusCode).toBe(201);

			// 5. Author-delete nested reply -> ONLY R(qA1) (root question ID, not parentId, not F)
			recordedCalls = [];
			const delChild = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${rChildId}`,
				headers: { cookie: "sid=tok-a2" },
			});
			expect(delChild.statusCode).toBe(200);
			expect(delChild.json()).toEqual({ id: rChildId, questionId: qA1Id });
			expectExactPurgeCalls([repliesUrl(qA1Id)]);

			// 6. Author-delete question qA2 -> ONLY F(slugA), NEVER R(qA2)
			recordedCalls = [];
			const delQA2 = await app.inject({
				method: "DELETE",
				url: `/api/forum/questions/${qA2Id}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(delQA2.statusCode).toBe(200);
			expectExactPurgeCalls([feedUrl(slugA)]);

			// 7. Votes and reports -> ZERO purges
			recordedCalls = [];
			const outboxBeforeNonPurge = await prisma.forumCachePurgeEvent.count();
			expect(
				(
					await app.inject({
						method: "POST",
						url: `/api/forum/questions/${qA1Id}/votes`,
						headers: { cookie: "sid=tok-a2" },
						payload: { voteValue: 1 },
					})
				).statusCode,
			).toBe(200);
			expect(
				(
					await app.inject({
						method: "DELETE",
						url: `/api/forum/questions/${qA1Id}/votes`,
						headers: { cookie: "sid=tok-a2" },
					})
				).statusCode,
			).toBe(200);
			expect(
				(
					await app.inject({
						method: "POST",
						url: `/api/forum/replies/${r1Id}/votes`,
						headers: { cookie: "sid=tok-a2" },
						payload: { voteValue: -1 },
					})
				).statusCode,
			).toBe(200);
			expect(
				(
					await app.inject({
						method: "POST",
						url: `/api/forum/questions/${qA1Id}/reports`,
						headers: { cookie: "sid=tok-a2" },
						payload: { reason: "spam" },
					})
				).statusCode,
			).toBe(201);
			expect(
				(
					await app.inject({
						method: "POST",
						url: `/api/forum/replies/${r1Id}/reports`,
						headers: { cookie: "sid=tok-a2" },
						payload: { reason: "other" },
					})
				).statusCode,
			).toBe(201);
			expect(recordedCalls).toHaveLength(0);
			expect(await prisma.forumCachePurgeEvent.count()).toBe(
				outboxBeforeNonPurge,
			);

			// 8. Metadata-only moderation (lock/unlock/pin/unpin) -> ZERO purges
			recordedCalls = [];
			for (const action of ["lock", "unlock", "pin", "unpin"] as const) {
				const modRes = await app.inject({
					method: "POST",
					url: `/api/forum/questions/${qA1Id}/moderation`,
					headers: { cookie: "sid=tok-mod" },
					payload: { action },
				});
				expect(modRes.statusCode).toBe(204);
			}
			expect(recordedCalls).toHaveLength(0);

			// 9. Moderator hiding/unhiding a question -> BOTH F(slugA) AND R(qA1); repeated hide -> 0
			recordedCalls = [];
			const modHideQ = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${qA1Id}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "hide", reason: "policy" },
			});
			expect(modHideQ.statusCode).toBe(204);
			expectExactPurgeCalls([feedUrl(slugA), repliesUrl(qA1Id)]);

			// Repeated hide on already hidden question -> no visibility change -> 0 purges
			recordedCalls = [];
			const modHideAgain = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${qA1Id}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "hide" },
			});
			expect(modHideAgain.statusCode).toBe(204);
			expect(recordedCalls).toHaveLength(0);

			// Unhide question -> BOTH F(slugA) AND R(qA1)
			recordedCalls = [];
			const modUnhideQ = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${qA1Id}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "unhide" },
			});
			expect(modUnhideQ.statusCode).toBe(204);
			expectExactPurgeCalls([feedUrl(slugA), repliesUrl(qA1Id)]);

			// 10. Moderator hiding/unhiding a reply -> ONLY R(qA1), NOT F(slugA); repeated hide -> 0
			recordedCalls = [];
			const modHideR = await app.inject({
				method: "POST",
				url: `/api/forum/replies/${r1Id}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "hide" },
			});
			expect(modHideR.statusCode).toBe(204);
			expectExactPurgeCalls([repliesUrl(qA1Id)]);

			recordedCalls = [];
			const modHideRAgain = await app.inject({
				method: "POST",
				url: `/api/forum/replies/${r1Id}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "hide" },
			});
			expect(modHideRAgain.statusCode).toBe(204);
			expect(recordedCalls).toHaveLength(0);

			recordedCalls = [];
			const modUnhideR = await app.inject({
				method: "POST",
				url: `/api/forum/replies/${r1Id}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "unhide" },
			});
			expect(modUnhideR.statusCode).toBe(204);
			expectExactPurgeCalls([repliesUrl(qA1Id)]);

			// 11. Transaction rollback leaves ZERO outbox events
			const countBeforeRollback = await prisma.forumCachePurgeEvent.count();
			await expect(
				prisma.$transaction(async (tx) => {
					await enqueueForumCachePurges(tx, [
						{ kind: "university_questions", key: slugB },
					]);
					throw new Error("simulated_tx_rollback");
				}),
			).rejects.toThrow("simulated_tx_rollback");
			expect(await prisma.forumCachePurgeEvent.count()).toBe(
				countBeforeRollback,
			);

			// Confirm qB1 remained untouched throughout
			const qBCheck = await prisma.question.findUnique({
				where: { id: qB1Id },
			});
			expect(qBCheck?.status).toBe("visible");
		});

		it("recovers durably from timeout, 429, 5xx, and HTTP 200 success:false without replaying writes, and alerts on persistent failure", async () => {
			const scenarios: Array<{
				name: string;
				expectedCode: string;
				expectedHttpStatus: number | null;
				behavior: FakeFetchBehavior;
			}> = [
				{
					name: "timeout",
					expectedCode: "timeout",
					expectedHttpStatus: null,
					behavior: async () => {
						const err = new Error("Request timed out");
						err.name = "TimeoutError";
						throw err;
					},
				},
				{
					name: "429",
					expectedCode: "http_429",
					expectedHttpStatus: 429,
					behavior: async () =>
						new Response(JSON.stringify({ success: false }), {
							status: 429,
							headers: { "retry-after": "1" },
						}),
				},
				{
					name: "5xx",
					expectedCode: "http_5xx",
					expectedHttpStatus: 503,
					behavior: async () =>
						new Response("upstream unavailable", { status: 503 }),
				},
				{
					name: "200 success:false",
					expectedCode: "cf_api_error",
					expectedHttpStatus: 200,
					behavior: async () =>
						new Response(
							JSON.stringify({
								success: false,
								errors: [{ code: 1000, message: "transient" }],
							}),
							{
								status: 200,
								headers: { "content-type": "application/json" },
							},
						),
				},
			];

			for (const scenario of scenarios) {
				recordedCalls = [];
				await prisma.forumCachePurgeEvent.deleteMany({});
				fetchBehavior = scenario.behavior;

				const beforeCount = await prisma.question.count({
					where: { universityId: uniAId },
				});
				const writeRes = await app.inject({
					method: "POST",
					url: `/api/forum/universities/${slugA}/questions`,
					headers: { cookie: "sid=tok-a1" },
					payload: {
						title: `Failure test ${scenario.name}`,
						body: "Committed despite purge failure",
					},
				});
				// Write succeeds and signals pending refresh
				expect(writeRes.statusCode).toBe(201);
				expect(writeRes.headers["x-cache-refresh"]).toBe("pending");
				const createdId = writeRes.json().id as string;

				const rowsAfterFail = await prisma.forumCachePurgeEvent.findMany({});
				expect(rowsAfterFail).toHaveLength(1);
				const failedEvent = rowsAfterFail[0];
				if (!failedEvent) throw new Error("Expected one outbox row");
				expect(failedEvent).toMatchObject({
					status: "pending",
					attempts: 1,
					targetKind: "university_questions",
					targetKey: slugA,
					lastErrorCode: scenario.expectedCode,
					lastHttpStatus: scenario.expectedHttpStatus,
				});

				// Recover provider and make row due immediately
				fetchBehavior = async () => okCloudflareResponse();
				await prisma.forumCachePurgeEvent.update({
					where: { id: failedEvent.id },
					data: { nextAttemptAt: new Date(Date.now() - 1000) },
				});

				const recovery = await coordinator.processDueOnce();
				expect(recovery).toEqual({
					claimed: 1,
					succeeded: 1,
					retried: 0,
					failed: 0,
				});

				// Delivered to exact same URL on attempt 2; user write NOT replayed
				expectExactPurgeCalls([feedUrl(slugA), feedUrl(slugA)]);
				const afterCount = await prisma.question.count({
					where: { universityId: uniAId },
				});
				expect(afterCount).toBe(beforeCount + 1);
				expect(
					await prisma.question.findUnique({ where: { id: createdId } }),
				).not.toBeNull();

				const finalRow = await prisma.forumCachePurgeEvent.findUniqueOrThrow({
					where: { id: failedEvent.id },
				});
				expect(finalRow.status).toBe("succeeded");
				expect(finalRow.attempts).toBe(2);
				expect(finalRow.completedAt).toBeInstanceOf(Date);
			}

			// Persistent failure exhausts maxAttempts (3) and triggers permanent_failure alert
			recordedCalls = [];
			alerts = [];
			await prisma.forumCachePurgeEvent.deleteMany({});
			fetchBehavior = async () =>
				new Response("persistent outage", { status: 502 });

			const failWrite = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slugA}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Persistent fail", body: "Body" },
			});
			expect(failWrite.statusCode).toBe(201);
			expect(failWrite.headers["x-cache-refresh"]).toBe("pending");

			const eventRow = await prisma.forumCachePurgeEvent.findFirstOrThrow({});
			for (let i = 0; i < 2; i++) {
				await prisma.forumCachePurgeEvent.update({
					where: { id: eventRow.id },
					data: { nextAttemptAt: new Date(Date.now() - 1000) },
				});
				await coordinator.processDueOnce();
			}

			const failedRow = await prisma.forumCachePurgeEvent.findUniqueOrThrow({
				where: { id: eventRow.id },
			});
			expect(failedRow.status).toBe("failed");
			expect(failedRow.attempts).toBe(3);
			expect(failedRow.lastErrorCode).toBe("http_5xx");
			expect(failedRow.lastHttpStatus).toBe(502);
			expect(alerts).toContainEqual({
				type: "permanent_failure",
				correlationId: eventRow.id,
				targetKind: "university_questions",
				attempts: 3,
				errorCode: "http_5xx",
				httpStatus: 502,
			});
			expect(JSON.stringify(alerts)).not.toContain(TEST_TOKEN);

			// Backlog alert triggers when pending events meet backlogAlertThreshold (2)
			alerts = [];
			await prisma.forumCachePurgeEvent.deleteMany({});
			await prisma.forumCachePurgeEvent.createMany({
				data: [
					{
						targetKind: "university_questions",
						targetKey: slugA,
						status: "pending",
						nextAttemptAt: new Date(Date.now() + 60_000),
					},
					{
						targetKind: "university_questions",
						targetKey: slugB,
						status: "pending",
						nextAttemptAt: new Date(Date.now() + 60_000),
					},
				],
			});
			await coordinator.processDueOnce();
			expect(
				alerts.some(
					(alert) => alert.type === "backlog" && alert.pendingCount === 2,
				),
			).toBe(true);
		});

		it("handles missing credentials, restart lease recovery, overlapping writes, and cold/off config safely", async () => {
			// 1. Env validation rejects missing/placeholder/HTTP config when caching is enabled in production
			const baseProd = {
				NODE_ENV: "production",
				DATABASE_URL: "postgresql://test:test@127.0.0.1:5432/test",
				REDIS_URL: "redis://127.0.0.1:6379",
				PUBLIC_FORUM_CACHE_ENABLED: "true",
			};
			expect(() => loadEnv(baseProd)).toThrow("PUBLIC_API_ORIGIN");
			expect(() =>
				loadEnv({
					...baseProd,
					PUBLIC_API_ORIGIN: "http://staging.kudadalje.info",
					CLOUDFLARE_ZONE_ID: TEST_ZONE_ID,
					CLOUDFLARE_CACHE_PURGE_TOKEN: TEST_TOKEN,
				}),
			).toThrow("PUBLIC_API_ORIGIN");
			expect(() =>
				loadEnv({
					...baseProd,
					PUBLIC_API_ORIGIN: TEST_ORIGIN,
					CLOUDFLARE_ZONE_ID: "not-hex",
					CLOUDFLARE_CACHE_PURGE_TOKEN: TEST_TOKEN,
				}),
			).toThrow("CLOUDFLARE_ZONE_ID");
			expect(() =>
				loadEnv({
					...baseProd,
					PUBLIC_API_ORIGIN: TEST_ORIGIN,
					CLOUDFLARE_ZONE_ID: TEST_ZONE_ID,
					CLOUDFLARE_CACHE_PURGE_TOKEN: "replace-me-placeholder-token",
				}),
			).toThrow("CLOUDFLARE_CACHE_PURGE_TOKEN");

			// Reject arbitrary path/query/non-HTTPS in buildForumPurgeUrl
			expect(() =>
				buildForumPurgeUrl("http://staging.kudadalje.info", {
					kind: "university_questions",
					key: slugA,
				}),
			).toThrow();
			expect(() =>
				buildForumPurgeUrl(`${TEST_ORIGIN}/api`, {
					kind: "university_questions",
					key: slugA,
				}),
			).toThrow();

			// 2. Runtime missing credentials makes zero HTTP requests and alerts
			const missingAlerts: PurgeAlert[] = [];
			let missingFetchCalls = 0;
			const missingProvider = new CloudflareCachePurgeProvider({
				publicApiOrigin: TEST_ORIGIN,
				zoneId: undefined,
				apiToken: undefined,
				fetchFn: async () => {
					missingFetchCalls++;
					return okCloudflareResponse();
				},
			});
			const missingCoordinator = new ForumCachePurgeCoordinator({
				prisma,
				publicApiOrigin: TEST_ORIGIN,
				provider: missingProvider,
				enqueueEnabled: true,
				deliveryEnabled: true,
				onAlert: (a) => missingAlerts.push(a),
			});
			const [missingEventId] = await prisma.$transaction((tx) =>
				missingCoordinator.enqueueInTransaction(tx, [
					{ kind: "university_questions", key: slugA },
				]),
			);
			const missingDelivery = await missingCoordinator.deliverAfterCommit([
				missingEventId as string,
			]);
			expect(missingDelivery.pendingRefresh).toBe(true);
			expect(missingFetchCalls).toBe(0);
			expect(missingAlerts).toContainEqual({
				type: "permanent_failure",
				correlationId: missingEventId,
				targetKind: "university_questions",
				attempts: 1,
				errorCode: "missing_credentials",
				httpStatus: undefined,
			});
			await missingCoordinator.stop();

			// 3. Restart recovery: reclaim expired processing lease + due pending row on a fresh coordinator
			await prisma.forumCachePurgeEvent.deleteMany({});
			recordedCalls = [];
			const crashedRow = await prisma.forumCachePurgeEvent.create({
				data: {
					targetKind: "university_questions",
					targetKey: slugA,
					status: "processing",
					attempts: 1,
					nextAttemptAt: new Date(Date.now() - 10_000),
					leasedUntil: new Date(Date.now() - 5_000),
					leaseOwner: "crashed-worker-1",
				},
			});
			const pendingRow = await prisma.forumCachePurgeEvent.create({
				data: {
					targetKind: "university_questions",
					targetKey: slugB,
					status: "pending",
					attempts: 0,
					nextAttemptAt: new Date(Date.now() - 5_000),
				},
			});

			const restartedCoordinator = new ForumCachePurgeCoordinator({
				prisma,
				publicApiOrigin: TEST_ORIGIN,
				provider: new CloudflareCachePurgeProvider({
					publicApiOrigin: TEST_ORIGIN,
					zoneId: TEST_ZONE_ID,
					apiToken: TEST_TOKEN,
					fetchFn: fakeFetch,
				}),
				enqueueEnabled: true,
				deliveryEnabled: true,
				workerId: "restarted-worker-2",
			});
			const recovered = await restartedCoordinator.processDueOnce(10);
			expect(recovered).toEqual({
				claimed: 2,
				succeeded: 2,
				retried: 0,
				failed: 0,
			});
			expectExactPurgeCalls([feedUrl(slugA), feedUrl(slugB)]);
			const postRestart = await prisma.forumCachePurgeEvent.findMany({
				where: { id: { in: [crashedRow.id, pendingRow.id] } },
			});
			expect(postRestart.every((r) => r.status === "succeeded")).toBe(true);
			await restartedCoordinator.stop();

			// 4. Overlapping writes: an in-flight purge does NOT swallow a later write for the same target
			await prisma.forumCachePurgeEvent.deleteMany({});
			recordedCalls = [];
			let releaseFirstFetch!: () => void;
			const firstFetchStarted = new Promise<void>((resolve) => {
				fetchBehavior = async (_call, idx) => {
					if (idx === 0) {
						resolve();
						await new Promise<void>((done) => {
							releaseFirstFetch = done;
						});
					}
					return okCloudflareResponse();
				};
			});

			const write1Promise = app.inject({
				method: "POST",
				url: `/api/forum/universities/${slugA}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Overlap 1", body: "Body 1" },
			});
			await firstFetchStarted;

			// While write 1's purge is actively in-flight, write 2 commits for the SAME slugA
			const write2Res = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slugA}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Overlap 2", body: "Body 2" },
			});
			expect(write2Res.statusCode).toBe(201);

			releaseFirstFetch();
			const write1Res = await write1Promise;
			expect(write1Res.statusCode).toBe(201);

			// Two separate outbox events created and two separate purges delivered
			expectExactPurgeCalls([feedUrl(slugA), feedUrl(slugA)]);
			const overlapEvents = await prisma.forumCachePurgeEvent.findMany({});
			expect(overlapEvents).toHaveLength(2);
			expect(overlapEvents.every((e) => e.status === "succeeded")).toBe(true);

			// 5. Cold/off configuration (PUBLIC_FORUM_CACHE_ENABLED=false) makes zero external requests and zero outbox rows
			await prisma.forumCachePurgeEvent.deleteMany({});
			let coldFetchCalls = 0;
			const coldCoordinator = new ForumCachePurgeCoordinator({
				prisma,
				publicApiOrigin: undefined,
				provider: new CloudflareCachePurgeProvider({
					publicApiOrigin: TEST_ORIGIN,
					zoneId: TEST_ZONE_ID,
					apiToken: TEST_TOKEN,
					fetchFn: async () => {
						coldFetchCalls++;
						return okCloudflareResponse();
					},
				}),
				enqueueEnabled: false,
				deliveryEnabled: false,
			});
			const coldApp = Fastify({ logger: false });
			coldApp.decorate(
				"env",
				loadEnv({
					NODE_ENV: "test",
					DATABASE_URL: assertIsolatedTestDatabase(databaseUrl ?? ""),
					REDIS_URL: "redis://127.0.0.1:6379",
					PUBLIC_FORUM_CACHE_ENABLED: "false",
				}),
			);
			coldApp.decorate("prisma", prisma);
			coldApp.decorate("redis", {} as never);
			coldApp.decorate("forumPurge", coldCoordinator);
			coldApp.setValidatorCompiler(validatorCompiler);
			coldApp.setSerializerCompiler(serializerCompiler);
			await coldApp.register(errorHandlerPlugin);
			await coldApp.register(sessionPlugin);
			coldApp.sessions = {
				get: async (token: string) => sessionsByToken.get(token) ?? null,
				revoke: async () => {},
			} as unknown as typeof coldApp.sessions;
			await coldApp.register(authGuardsPlugin);
			await coldApp.register(forumRoutes, { prefix: "/api/forum" });
			await coldApp.ready();

			const coldWrite = await coldApp.inject({
				method: "POST",
				url: `/api/forum/universities/${slugA}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Cold config write", body: "No purge" },
			});
			expect(coldWrite.statusCode).toBe(201);
			expect(coldWrite.headers["x-cache-refresh"]).toBeUndefined();
			expect(coldFetchCalls).toBe(0);
			expect(await prisma.forumCachePurgeEvent.count()).toBe(0);
			await coldApp.close();
			await coldCoordinator.stop();
		});
	},
);
