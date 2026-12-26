import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import Fastify, { type FastifyInstance } from "fastify";
import {
	serializerCompiler,
	validatorCompiler,
} from "fastify-type-provider-zod";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import { PRIVATE_NO_STORE_CACHE_CONTROL } from "../../src/lib/public-cache.js";
import { forumRoutes } from "../../src/modules/forum/forum.routes.js";
import { UsersRepository } from "../../src/modules/users/users.repository.js";
import { UsersService } from "../../src/modules/users/users.service.js";
import { authGuardsPlugin } from "../../src/plugins/auth-guards.js";
import { errorHandlerPlugin } from "../../src/plugins/error-handler.js";
import { sessionPlugin } from "../../src/plugins/session.js";

const databaseUrl = process.env.DATABASE_URL_TEST;

function assertIsolatedTestDatabase(url: string): string {
	const parsed = new URL(url);
	const isLocalHost =
		parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
	const dbName = parsed.pathname.replace(/^\/+/, "");
	if (!isLocalHost || !dbName.toLowerCase().includes("test")) {
		throw new Error(
			"Forum reply-delete integration tests require an isolated localhost *test* database",
		);
	}
	return url;
}

describe.skipIf(!databaseUrl)(
	"forum reply deletion and thread invariants",
	() => {
		let prisma: PrismaClient;
		let app: FastifyInstance;
		let users: UsersService;

		const runId = randomUUID().slice(0, 8);
		const slug = `rdel-${runId}`;
		const draftSlug = `rdel-draft-${runId}`;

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

		let uniId: string;
		let draftUniId: string;

		beforeAll(async () => {
			const safeUrl = assertIsolatedTestDatabase(databaseUrl ?? "");
			prisma = new PrismaClient({
				adapter: new PrismaPg({ connectionString: safeUrl }),
			});
			users = new UsersService(new UsersRepository(prisma));

			const env = loadEnv({
				NODE_ENV: "test",
				DATABASE_URL: safeUrl,
				REDIS_URL: "redis://127.0.0.1:6379",
				PUBLIC_FORUM_CACHE_ENABLED: "false",
			});

			app = Fastify({ logger: false });
			app.decorate("env", env);
			app.decorate("prisma", prisma);
			app.decorate("redis", {} as never);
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
						username: `rdel_${runId}_${tag}`,
						email: `rdel_${runId}_${tag}@example.test`,
						firstName: `User${tag}`,
						lastName: "Test",
						displayName: `User${tag} Test`,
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
				id: "s-a1",
				userId: author1Id,
				role: "student",
				ttlS: 3600,
				createdAt: nowSec,
				lastActivityAt: nowSec,
			});
			sessionsByToken.set("tok-a2", {
				id: "s-a2",
				userId: author2Id,
				role: "alumni",
				ttlS: 3600,
				createdAt: nowSec,
				lastActivityAt: nowSec,
			});
			sessionsByToken.set("tok-mod", {
				id: "s-mod",
				userId: moderatorId,
				role: "moderator",
				ttlS: 3600,
				createdAt: nowSec,
				lastActivityAt: nowSec,
			});

			const mkUni = (code: string, uniSlug: string, status: string) =>
				prisma.university.create({
					data: {
						code,
						slug: uniSlug,
						sector: "public",
						status,
						address: "Sarajevo",
						latitude: 43.85,
						longitude: 18.41,
						logoUrl: `https://example.test/${uniSlug}/logo`,
						backdropUrl: `https://example.test/${uniSlug}/bg`,
						websiteUrl: `https://example.test/${uniSlug}`,
					},
				});

			const [u1, uDraft] = await Promise.all([
				mkUni(`RD1${runId}`, slug, "published"),
				mkUni(`RDD${runId}`, draftSlug, "draft"),
			]);
			uniId = u1.id;
			draftUniId = uDraft.id;
		});

		afterAll(async () => {
			if (prisma) {
				await prisma.question.deleteMany({
					where: { universityId: { in: [uniId, draftUniId] } },
				});
				await prisma.university.deleteMany({
					where: { id: { in: [uniId, draftUniId] } },
				});
				await prisma.user.deleteMany({
					where: { id: { in: [author1Id, author2Id, moderatorId] } },
				});
				await prisma.$disconnect();
			}
			if (app) await app.close();
		});

		it("enforces auth, UUID validation, ownership, and fail-closed availability on DELETE /replies/:id", async () => {
			const qRes = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Guard check", body: "Question body" },
			});
			expect(qRes.statusCode).toBe(201);
			const questionId = qRes.json().id as string;

			const rRes = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${questionId}/replies`,
				headers: { cookie: "sid=tok-a1" },
				payload: { body: "Owner reply text" },
			});
			expect(rRes.statusCode).toBe(201);
			const replyId = rRes.json().id as string;

			// Invalid UUID -> 400 private, no-store
			const badId = await app.inject({
				method: "DELETE",
				url: "/api/forum/replies/not-a-uuid",
				headers: { cookie: "sid=tok-a1" },
			});
			expect(badId.statusCode).toBe(400);
			expect(badId.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);

			// Guest -> 401
			const guest = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${replyId}`,
			});
			expect(guest.statusCode).toBe(401);
			expect(guest.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);

			// Non-owner -> 403
			const nonOwner = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${replyId}`,
				headers: { cookie: "sid=tok-a2" },
			});
			expect(nonOwner.statusCode).toBe(403);
			expect(nonOwner.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);

			// Unknown reply -> 404
			const missing = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${randomUUID()}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(missing.statusCode).toBe(404);

			// Hidden reply -> 404
			const hiddenReply = await prisma.reply.create({
				data: {
					questionId,
					authorId: author1Id,
					body: "Already hidden by mod",
					status: "hidden",
				},
			});
			const hiddenDel = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${hiddenReply.id}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(hiddenDel.statusCode).toBe(404);

			// Reply on hidden question -> 404
			const hiddenQ = await prisma.question.create({
				data: {
					universityId: uniId,
					authorId: author1Id,
					title: "Hidden Q",
					body: "Hidden",
					status: "hidden",
				},
			});
			const replyOnHiddenQ = await prisma.reply.create({
				data: {
					questionId: hiddenQ.id,
					authorId: author1Id,
					body: "Reply on hidden Q",
				},
			});
			const delOnHiddenQ = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${replyOnHiddenQ.id}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(delOnHiddenQ.statusCode).toBe(404);

			// Reply on draft university -> 404
			const draftQ = await prisma.question.create({
				data: {
					universityId: draftUniId,
					authorId: author1Id,
					title: "Draft uni Q",
					body: "Draft",
				},
			});
			const replyOnDraftUni = await prisma.reply.create({
				data: {
					questionId: draftQ.id,
					authorId: author1Id,
					body: "Reply on draft uni",
				},
			});
			const delOnDraftUni = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${replyOnDraftUni.id}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(delOnDraftUni.statusCode).toBe(404);
		});

		it("clears text/attribution/acceptedReplyId, preserves children, updates trigger count, blocks mod restore, and removes residual text from all reads", async () => {
			const qRes = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Accepted & nested", body: "Root body" },
			});
			const questionId = qRes.json().id as string;

			const parentRes = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${questionId}/replies`,
				headers: { cookie: "sid=tok-a1" },
				payload: { body: "Sensitive parent reply text" },
			});
			const parentId = parentRes.json().id as string;

			const childRes = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${questionId}/replies`,
				headers: { cookie: "sid=tok-a2" },
				payload: { body: "Surviving child reply", parentId },
			});
			expect(childRes.statusCode).toBe(201);
			const childId = childRes.json().id as string;

			// Mark parent as acceptedReplyId
			await prisma.question.update({
				where: { id: questionId },
				data: { acceptedReplyId: parentId },
			});

			const beforeQ = await prisma.question.findUniqueOrThrow({
				where: { id: questionId },
				select: { replyCount: true, acceptedReplyId: true },
			});
			expect(beforeQ).toEqual({ replyCount: 2, acceptedReplyId: parentId });

			// Owner deletes parent reply
			const delRes = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${parentId}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(delRes.statusCode).toBe(200);
			expect(delRes.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);
			expect(delRes.json()).toEqual({ id: parentId, questionId });
			expect(delRes.body).not.toContain("Sensitive parent reply text");

			// Stored row cleared, trigger decremented replyCount to 1, acceptedReplyId cleared
			const storedParent = await prisma.reply.findUniqueOrThrow({
				where: { id: parentId },
			});
			expect(storedParent.deletedAt).toBeInstanceOf(Date);
			expect(storedParent.authorId).toBeNull();
			expect(storedParent.body).toBe("");
			expect(storedParent.status).toBe("hidden");

			const afterQ = await prisma.question.findUniqueOrThrow({
				where: { id: questionId },
				select: { replyCount: true, acceptedReplyId: true },
			});
			expect(afterQ).toEqual({ replyCount: 1, acceptedReplyId: null });

			// Child survived intact in public, legacy, and state reads; parent text gone everywhere
			const publicReplies = await app.inject({
				url: `/api/forum/public/questions/${questionId}/replies`,
			});
			expect(publicReplies.statusCode).toBe(200);
			expect(publicReplies.json().items).toHaveLength(1);
			expect(publicReplies.json().items[0]).toMatchObject({
				id: childId,
				parentId,
				depth: 1,
				body: "Surviving child reply",
			});
			expect(publicReplies.body).not.toContain("Sensitive parent reply text");

			const legacyReplies = await app.inject({
				url: `/api/forum/questions/${questionId}/replies`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(legacyReplies.statusCode).toBe(200);
			expect(legacyReplies.json().map((r: { id: string }) => r.id)).toEqual([
				childId,
			]);
			expect(legacyReplies.body).not.toContain("Sensitive parent reply text");

			const stateRes = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/discussion-state`,
				headers: { cookie: "sid=tok-a1" },
				payload: {
					questionIds: [questionId],
					replyIds: [parentId, childId],
				},
			});
			expect(stateRes.statusCode).toBe(200);
			expect(stateRes.json().questions[questionId].replyCount).toBe(1);
			expect(Object.keys(stateRes.json().replies)).toEqual([childId]);

			// Dashboard reads contain no deleted reply or residual text
			const myReplies = await users.getMyReplies(author1Id, {
				page: 1,
				pageSize: 50,
			});
			expect(myReplies.items.some((r) => r.id === parentId)).toBe(false);
			expect(JSON.stringify(myReplies)).not.toContain(
				"Sensitive parent reply text",
			);

			// Voting on deleted reply fails closed with 404
			const voteDeleted = await app.inject({
				method: "POST",
				url: `/api/forum/replies/${parentId}/votes`,
				headers: { cookie: "sid=tok-a2" },
				payload: { voteValue: 1 },
			});
			expect(voteDeleted.statusCode).toBe(404);

			// Moderator cannot unhide or approve an author-erased reply
			for (const action of ["unhide", "approve"] as const) {
				const modRes = await app.inject({
					method: "POST",
					url: `/api/forum/replies/${parentId}/moderation`,
					headers: { cookie: "sid=tok-mod" },
					payload: { action },
				});
				expect(modRes.statusCode).toBe(404);
			}
			const stillDeleted = await prisma.reply.findUniqueOrThrow({
				where: { id: parentId },
			});
			expect(stillDeleted.status).toBe("hidden");
			expect(stillDeleted.deletedAt).not.toBeNull();
		});

		it("handles double-delete and concurrent reply creation vs parent deletion without orphaning", async () => {
			const qRes = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Concurrency test", body: "Race body" },
			});
			const questionId = qRes.json().id as string;

			const r1Res = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${questionId}/replies`,
				headers: { cookie: "sid=tok-a1" },
				payload: { body: "Double delete target" },
			});
			const r1Id = r1Res.json().id as string;

			// Concurrent double-delete: exactly one 200 and one 404, replyCount === 0
			const [delA, delB] = await Promise.all([
				app.inject({
					method: "DELETE",
					url: `/api/forum/replies/${r1Id}`,
					headers: { cookie: "sid=tok-a1" },
				}),
				app.inject({
					method: "DELETE",
					url: `/api/forum/replies/${r1Id}`,
					headers: { cookie: "sid=tok-a1" },
				}),
			]);
			expect([delA.statusCode, delB.statusCode].sort()).toEqual([200, 404]);
			const afterDouble = await prisma.question.findUniqueOrThrow({
				where: { id: questionId },
				select: { replyCount: true },
			});
			expect(afterDouble.replyCount).toBe(0);

			// Concurrent reply creation referencing parent vs parent deletion
			const parentRes = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${questionId}/replies`,
				headers: { cookie: "sid=tok-a1" },
				payload: { body: "Racing parent" },
			});
			const parentId = parentRes.json().id as string;

			const [childWrite, parentDelete] = await Promise.all([
				app.inject({
					method: "POST",
					url: `/api/forum/questions/${questionId}/replies`,
					headers: { cookie: "sid=tok-a2" },
					payload: { body: "Racing child", parentId },
				}),
				app.inject({
					method: "DELETE",
					url: `/api/forum/replies/${parentId}`,
					headers: { cookie: "sid=tok-a1" },
				}),
			]);

			expect(parentDelete.statusCode).toBe(200);
			expect([201, 400]).toContain(childWrite.statusCode);
			const storedQ = await prisma.question.findUniqueOrThrow({
				where: { id: questionId },
				select: {
					replyCount: true,
					replies: { where: { status: "visible", deletedAt: null } },
				},
			});
			if (childWrite.statusCode === 201) {
				// Child committed before parent delete -> child survives & count matches
				expect(storedQ.replyCount).toBe(1);
				expect(storedQ.replies.map((r) => r.id)).toEqual([
					childWrite.json().id,
				]);
			} else {
				// Parent delete committed first -> child rejected & zero orphans
				expect(storedQ.replyCount).toBe(0);
				expect(storedQ.replies).toHaveLength(0);
			}
		});

		it("allows reply deletion on moderator-locked questions and removes tombstone notice when the last reply is deleted", async () => {
			// 1. Moderator-locked question: reply author can still delete own reply
			const lockedQRes = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Mod locked thread", body: "Body" },
			});
			const lockedQId = lockedQRes.json().id as string;
			const lockedReplyRes = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${lockedQId}/replies`,
				headers: { cookie: "sid=tok-a2" },
				payload: { body: "Reply before lock" },
			});
			const lockedReplyId = lockedReplyRes.json().id as string;

			const modLock = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${lockedQId}/moderation`,
				headers: { cookie: "sid=tok-mod" },
				payload: { action: "lock" },
			});
			expect(modLock.statusCode).toBe(204);

			// Creating a new reply is still blocked (409 thread_closed), but deleting own reply succeeds (200)
			const blockedCreate = await app.inject({
				method: "POST",
				url: `/api/forum/questions/${lockedQId}/replies`,
				headers: { cookie: "sid=tok-a2" },
				payload: { body: "Blocked after lock" },
			});
			expect(blockedCreate.statusCode).toBe(409);

			const delOnLocked = await app.inject({
				method: "DELETE",
				url: `/api/forum/replies/${lockedReplyId}`,
				headers: { cookie: "sid=tok-a2" },
			});
			expect(delOnLocked.statusCode).toBe(200);
			expect(delOnLocked.json()).toEqual({
				id: lockedReplyId,
				questionId: lockedQId,
			});

			// 2. Author-deleted tombstone question through last-reply deletion
			const tombQRes = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/questions`,
				headers: { cookie: "sid=tok-a1" },
				payload: { title: "Soon tombstone", body: "Will be deleted" },
			});
			const tombQId = tombQRes.json().id as string;

			const r1 = (
				await app.inject({
					method: "POST",
					url: `/api/forum/questions/${tombQId}/replies`,
					headers: { cookie: "sid=tok-a1" },
					payload: { body: "Tomb reply 1" },
				})
			).json().id as string;
			const r2 = (
				await app.inject({
					method: "POST",
					url: `/api/forum/questions/${tombQId}/replies`,
					headers: { cookie: "sid=tok-a2" },
					payload: { body: "Tomb reply 2" },
				})
			).json().id as string;

			const delQ = await app.inject({
				method: "DELETE",
				url: `/api/forum/questions/${tombQId}`,
				headers: { cookie: "sid=tok-a1" },
			});
			expect(delQ.statusCode).toBe(200);

			const stateWith2 = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/discussion-state`,
				payload: { includeNotices: true },
			});
			expect(
				stateWith2.json().notices.find((n: { id: string }) => n.id === tombQId),
			).toMatchObject({ id: tombQId, replyCount: 2 });

			// Delete reply 1 on tombstone -> notice remains with replyCount 1
			expect(
				(
					await app.inject({
						method: "DELETE",
						url: `/api/forum/replies/${r1}`,
						headers: { cookie: "sid=tok-a1" },
					})
				).statusCode,
			).toBe(200);

			const stateWith1 = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/discussion-state`,
				payload: { includeNotices: true },
			});
			expect(
				stateWith1.json().notices.find((n: { id: string }) => n.id === tombQId),
			).toMatchObject({ id: tombQId, replyCount: 1 });

			// Delete last reply (reply 2) on tombstone -> notice removed & R(tombQ) returns 404
			expect(
				(
					await app.inject({
						method: "DELETE",
						url: `/api/forum/replies/${r2}`,
						headers: { cookie: "sid=tok-a2" },
					})
				).statusCode,
			).toBe(200);

			const stateWith0 = await app.inject({
				method: "POST",
				url: `/api/forum/universities/${slug}/discussion-state`,
				payload: { includeNotices: true },
			});
			expect(
				stateWith0.json().notices.some((n: { id: string }) => n.id === tombQId),
			).toBe(false);

			const goneReplies = await app.inject({
				url: `/api/forum/public/questions/${tombQId}/replies`,
			});
			expect(goneReplies.statusCode).toBe(404);
			expect(goneReplies.headers["cache-control"]).toBe(
				PRIVATE_NO_STORE_CACHE_CONTROL,
			);
		});
	},
);
