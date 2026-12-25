import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import { ForumRepository } from "../../src/modules/forum/forum.repository.js";
import { ForumService } from "../../src/modules/forum/forum.service.js";
import { UsersRepository } from "../../src/modules/users/users.repository.js";
import { UsersService } from "../../src/modules/users/users.service.js";

const url = process.env.DATABASE_URL_TEST;
describe.skipIf(!url)("university forum on migrated test database", () => {
	const slug = `forum-${randomUUID().slice(0, 8)}`;
	const owner = { userId: randomUUID(), role: "user" as const };
	const voter = { userId: randomUUID(), role: "alumni" as const };
	const member = { userId: randomUUID(), role: "student" as const };
	let db: PrismaClient;
	let forum: ForumService;
	let users: UsersService;
	let universityId: string;
	const page = { page: 1, pageSize: 20 };
	const ask = () =>
		forum.createQuestion(slug, owner, { title: "Pitanje?", body: "" });
	beforeAll(async () => {
		if (!url || !new URL(url).pathname.includes("test"))
			throw Error("Use an isolated test database");
		db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
		forum = new ForumService(new ForumRepository(db));
		users = new UsersService(new UsersRepository(db));
		await db.locale.upsert({
			where: { code: "bs" },
			update: {},
			create: { code: "bs", name: "Bosanski", sortOrder: 1 },
		});
		const uni = await db.university.create({
			data: {
				code: slug,
				slug,
				sector: "public",
				status: "published",
				address: slug,
				latitude: 43,
				longitude: 18,
				logoUrl: slug,
				backdropUrl: slug,
				websiteUrl: slug,
			},
		});
		universityId = uni.id;
		for (const a of [owner, member, voter]) {
			const username = a.userId.slice(0, 8);
			await db.user.create({
				data: {
					id: a.userId,
					username,
					email: `${username}@example.test`,
					firstName: "Ana",
					lastName: "Šarić",
					displayName: "Ana Šarić",
					role: a.role,
					status: "active",
					profileVisibility: "members",
				},
			});
		}
	});
	afterAll(async () => {
		if (!db) return;
		if (universityId) {
			await db.question.deleteMany({ where: { universityId } });
			await db.university.delete({ where: { id: universityId } });
		}
		await db.user.deleteMany({
			where: { id: { in: [owner.userId, member.userId, voter.userId] } },
		});
		await db.$disconnect();
	});
	it("honors visibility, edits only changed text and rejects stale or foreign edits", async () => {
		const q = await ask();
		expect(q.author.displayName).toBe("Ana Š.");
		expect(JSON.stringify(q)).not.toContain("Šarić");
		const name = q.author.username as string;
		expect(await users.getPublicProfile(name, false)).toEqual({
			membersOnly: true,
		});
		const profile = await users.getPublicProfile(name, true);
		expect(profile.membersOnly).toBe(false);
		expect(JSON.stringify(profile)).not.toContain("email");
		const input = { title: q.title, body: q.body, revision: q.revision };
		expect(
			(await forum.manageQuestion(q.id, owner, input)).editedAt,
		).toBeNull();
		await expect(
			forum.manageQuestion(q.id, member, input),
		).rejects.toMatchObject({ statusCode: 403 });
		await expect(
			forum.manageQuestion(q.id, member, null),
		).rejects.toMatchObject({ statusCode: 403 });
		const updated = await forum.manageQuestion(q.id, owner, {
			...input,
			title: "Edited",
		});
		expect(updated.revision).toBe(2);
		await expect(
			forum.manageQuestion(q.id, owner, input),
		).rejects.toMatchObject({ code: "stale_question" });
		await forum.manageQuestion(q.id, owner, null);
		await expect(forum.getQuestion(q.id)).rejects.toMatchObject({
			statusCode: 404,
		});
	});
	it("serializes votes and returns only the viewer's selection on questions and replies", async () => {
		const q = await ask();
		const reply = await forum.createReply(q.id, owner, { body: "Vote here" });
		const child = await forum.createReply(q.id, owner, {
			body: "Nested",
			parentId: reply.id,
		});
		for (const [kind, id] of [
			["questions", q.id],
			["replies", child.id],
		] as const) {
			const vote = (value: 1 | -1 | null) =>
				forum.vote(member, kind, id, value);
			const read = async (viewer?: string) =>
				kind === "questions"
					? forum.getQuestion(id, viewer)
					: (await forum.listReplies(q.id, viewer)).find((r) => r.id === id);
			await expect(forum.vote(owner, kind, id, 1)).rejects.toMatchObject({
				statusCode: 403,
			});
			await Promise.all([vote(1), vote(1), forum.vote(voter, kind, id, 1)]);
			expect(await read(member.userId)).toMatchObject({
				score: 2,
				viewerVote: 1,
			});
			expect(await read()).toMatchObject({ score: 2, viewerVote: null });
			expect(await vote(-1)).toEqual({ score: 0, viewerVote: -1 });
			expect(await read(voter.userId)).toMatchObject({
				score: 0,
				viewerVote: 1,
			});
			expect(await read(member.userId)).toMatchObject({
				score: 0,
				viewerVote: -1,
			});
			expect(await forum.vote(voter, kind, id, null)).toEqual({
				score: -1,
				viewerVote: null,
			});
			if (kind === "questions") {
				const feed = await forum.listQuestions(
					slug,
					{ ...page, sort: "recent" },
					member.userId,
				);
				expect(feed.items.find((item) => item.id === id)).toMatchObject({
					score: -1,
					viewerVote: -1,
					revision: 1,
				});
			}
			expect(await vote(null)).toEqual({ score: 0, viewerVote: null });
			expect(await vote(null)).toEqual({ score: 0, viewerVote: null });
		}
		await db.reply.update({
			where: { id: child.id },
			data: { status: "hidden" },
		});
		await expect(
			forum.vote(member, "replies", child.id, 1),
		).rejects.toMatchObject({ statusCode: 404 });
		await forum.manageQuestion(q.id, owner, null);
		await expect(
			forum.vote(member, "questions", q.id, 1),
		).rejects.toMatchObject({ code: "thread_closed" });
		await expect(
			forum.vote(member, "replies", reply.id, -1),
		).rejects.toMatchObject({ code: "thread_closed" });
	});
	it("protects withdrawn universities, hidden questions and locked discussions", async () => {
		const q = await ask();
		for (const data of [
			{ status: "draft" },
			{ status: "archived" },
			{ status: "published", deleted: true },
		]) {
			await db.university.update({ where: { id: universityId }, data });
			await expect(
				forum.vote(member, "questions", q.id, 1),
			).rejects.toMatchObject({ statusCode: 404 });
			await expect(ask()).rejects.toMatchObject({ statusCode: 404 });
			await expect(forum.listReplies(q.id)).rejects.toMatchObject({
				statusCode: 404,
			});
			await expect(
				forum.createReply(q.id, member, { body: "No" }),
			).rejects.toMatchObject({ statusCode: 404 });
		}
		await db.university.update({
			where: { id: universityId },
			data: { status: "published", deleted: false },
		});
		await db.question.update({
			where: { id: q.id },
			data: { status: "hidden" },
		});
		await expect(forum.listReplies(q.id)).rejects.toMatchObject({
			statusCode: 404,
		});
		await db.question.update({
			where: { id: q.id },
			data: { status: "visible", lockedAt: new Date() },
		});
		await expect(
			forum.vote(member, "questions", q.id, 1),
		).rejects.toMatchObject({ code: "thread_closed" });
		expect(await forum.listReplies(q.id)).toEqual([]);
		await expect(
			forum.createReply(q.id, member, { body: "No" }),
		).rejects.toMatchObject({ code: "thread_closed" });
	});
	it("preserves replies, removes deleted posts and follows visibility trigger counts", async () => {
		const q = await ask();
		const r = await forum.createReply(q.id, member, { body: "Prvi\nDrugi" });
		const deleted = await forum.manageQuestion(q.id, owner, null);
		expect(deleted).toMatchObject({
			title: "",
			body: "",
			author: { id: null },
			replyCount: 1,
		});
		expect(
			(await users.getMyPosts(owner.userId, page)).items.some(
				(p) => p.id === q.id,
			),
		).toBe(false);
		expect(
			(await users.getMyReplies(member.userId, page)).items[0]?.question
				.deletedAt,
		).toBeTruthy();
		await expect(
			forum.createReply(q.id, owner, { body: "No" }),
		).rejects.toMatchObject({ code: "thread_closed" });
		await db.reply.update({ where: { id: r.id }, data: { status: "hidden" } });
		await expect(forum.getQuestion(q.id)).rejects.toMatchObject({
			statusCode: 404,
		});
		await db.reply.update({ where: { id: r.id }, data: { status: "visible" } });
		expect((await forum.getQuestion(q.id)).replyCount).toBe(1);
	});
	it("never loses an accepted reply when deletion races the writer", async () => {
		const q = await ask();
		const [written, deleted] = await Promise.allSettled([
			forum.createReply(q.id, member, { body: "Reply" }),
			forum.manageQuestion(q.id, owner, null),
		]);
		expect(deleted.status).toBe("fulfilled");
		const stored = await db.question.findUniqueOrThrow({
			where: { id: q.id },
			include: { replies: true },
		});
		if (written.status === "rejected")
			expect(written.reason).toMatchObject({ code: "thread_closed" });
		expect(stored.replyCount).toBe(written.status === "fulfilled" ? 1 : 0);
		expect(stored.replies.length).toBe(stored.replyCount);
		expect(stored.lockedAt).toBeTruthy();
	});
	it("keeps text after account deletion and removes attribution", async () => {
		const q = await ask();
		await forum.createReply(q.id, member, { body: "Keep this" });
		await db.user.delete({ where: { id: member.userId } });
		expect((await forum.listReplies(q.id))[0]).toMatchObject({
			body: "Keep this",
			author: { id: null, role: null, displayName: null, username: null },
		});
	});
});
