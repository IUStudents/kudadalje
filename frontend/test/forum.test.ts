import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import bs from "../content/locale/bs/universityDetail.json";
import profile from "../content/locale/en/profile.json";
import en from "../content/locale/en/universityDetail.json";
import { replyCount } from "../src/components/universities/ForumThreadCard";
import {
	applyVote,
	feedOptions,
	type Question,
	questionOptions,
	reconcile,
	repliesOptions,
} from "../src/lib/forum/api";
import { resolveForumIntent } from "../src/lib/forum/intent";
import { replyTree } from "../src/lib/forum/replies";

const id = "0192f0c2-0000-7000-8000-000000000001";
describe("live forum", () => {
	it("returns guests to the selected reply only with a valid question and parent", () => {
		const parentId = "0192f0c2-0000-7000-8000-000000000002";
		const destination = { uni: "ius", faculty: "fba", question: id, parentId };
		expect(resolveForumIntent(destination, "en")).toMatchObject({
			search: { question: id, faculty: "fba" },
			hash: `reply-${parentId}`,
		});
		expect(resolveForumIntent({ uni: "ius", parentId }, "bs")).toBeUndefined();
		expect(
			resolveForumIntent({ ...destination, parentId: "../login" }, "bs"),
		).toBeUndefined();
	});
	it("groups siblings in API order, keeping visible descendants of missing replies", () => {
		function row(key: string, parentId: string | null, depth: number) {
			return {
				id: key,
				score: 0,
				viewerVote: null,
				questionId: id,
				parentId,
				depth,
				body: key,
				createdAt: "",
				author: { id: null, username: null, displayName: null, role: null },
			};
		}
		const roots = replyTree([
			row("a", null, 0),
			row("b", null, 0),
			row("a1", "a", 1),
			row("a2", "a", 1),
			row("c", "hidden", 2),
			row("a11", "a1", 2),
			row("c1", "c", 3),
		]);
		expect(roots.map((n) => n.reply.id)).toEqual(["a", "b", "c"]);
		expect(roots[0]?.children.map((n) => n.reply.id)).toEqual(["a1", "a2"]);
		expect(roots[0]?.children[0]?.children[0]?.reply.id).toBe("a11");
		expect(roots[2]?.children[0]?.reply.id).toBe("c1");
	});
	it("retains validated deep links and locale", () => {
		expect(
			resolveForumIntent({ uni: "ius", question: id, faculty: "fba" }, "en"),
		).toMatchObject({
			params: { locale: "en", uni: "ius" },
			search: { question: id, faculty: "fba" },
			hash: id,
		});
		expect(
			resolveForumIntent({ uni: "ius", question: "../../login" }, "bs"),
		).toBeUndefined();
	});
	it("uses the correct singular and plural endings", () => {
		for (const n of [1, 2, 4, 5, 11, 12, 21, 22, 101, 111]) {
			const one = [1, 21, 101].includes(n);
			expect(replyCount(n, "bs", { profile, universityDetail: bs })).toBe(
				`${n} ${one ? "odgovor" : "odgovora"}`,
			);
			expect(replyCount(n, "en", { profile, universityDetail: en })).toBe(
				`${n} ${n === 1 ? "reply" : "replies"}`,
			);
		}
	});
	it("updates only the voting account’s question, page and nested reply caches", () => {
		const client = new QueryClient();
		const viewer = "member";
		const target = { slug: "ius", questionId: id };
		const key = feedOptions(target.slug, viewer).queryKey;
		const detail = questionOptions(id, viewer).queryKey;
		const other = questionOptions(id, "other").queryKey;
		const list = repliesOptions(id, viewer).queryKey;
		const question = { id, score: 0, viewerVote: null };
		const posts = ["dashboard", "tabs", "author", "posts", "en", 20];
		const replies = ["dashboard", "tabs", "author", "replies", "en", 20];
		for (const tab of [posts, replies]) client.setQueryData(tab, {});
		client.setQueryData([...key], {
			pages: [{ items: [{ ...question, id: "else" }] }, { items: [question] }],
			pageParams: [1, 2],
		});
		for (const k of [detail, other]) client.setQueryData([...k], question);
		client.setQueryData(
			[...list],
			[
				{ ...question, id: "parent" },
				{ ...question, id: "child", parentId: "parent" },
			],
		);
		applyVote(client, viewer, target, { score: -2, viewerVote: -1 });
		expect(client.getQueryData(detail)).toMatchObject({
			score: -2,
			viewerVote: -1,
		});
		expect(client.getQueryData(other)).toEqual(question);
		expect(
			client.getQueryData(key)?.pages.map((p) => p.items[0]?.score),
		).toEqual([0, -2]);
		expect(client.getQueryState(posts)?.isInvalidated).toBe(true);
		expect(client.getQueryState(replies)?.isInvalidated).toBe(false);
		applyVote(
			client,
			viewer,
			{ ...target, replyId: "child" },
			{ score: 3, viewerVote: 1 },
		);
		expect(client.getQueryData(list)?.map((r) => r.viewerVote)).toEqual([
			null,
			1,
		]);
		expect(client.getQueryState(replies)?.isInvalidated).toBe(true);
		client.clear();
	});
	it("deduplicates an accepted reply, preserves other pages and invalidates only the owner’s activity", async () => {
		const client = new QueryClient();
		const key = feedOptions("ius", "owner").queryKey,
			replies = repliesOptions(id, "owner").queryKey;
		const author = {
			id: "owner",
			displayName: "Ana K.",
			username: "ana",
			role: "user" as const,
		};
		const q: Question = {
			id,
			universitySlug: "ius",
			universityId: "uni",
			author,
			body: "",
			revision: 1,
			title: "Question",
			createdAt: "",
			lastActivityAt: "",
			editedAt: null,
			deletedAt: null,
			lockedAt: null,
			pinnedAt: null,
			status: "visible",
			score: 0,
			viewerVote: null,
			replyCount: 1,
		};
		const reply = {
			author,
			id: "reply",
			score: 0,
			viewerVote: null,
			parentId: null,
			depth: 0,
			questionId: id,
			body: "Text",
			createdAt: "",
		};
		client.setQueryData(key, {
			pages: [
				{ page: 1, total: 2, pageSize: 1, items: [{ ...q, id: "other" }] },
				{ page: 2, total: 2, pageSize: 1, items: [q] },
			],
			pageParams: [1, 2],
		});
		client.setQueryData(replies, [reply]);
		const tabs = ["owner", "other"].flatMap((owner) =>
			["en", "bs"].map((locale) => [
				"dashboard",
				"tabs",
				owner,
				"posts",
				locale,
				20,
			]),
		);
		for (const tab of tabs) client.setQueryData(tab, {});
		await reconcile(client, "owner", q, "reply", reply);
		expect(client.getQueryData(replies)).toEqual([reply]);
		expect(
			client.getQueryData(key)?.pages.map((page) => page.items[0]?.replyCount),
		).toEqual([1, 2]);
		for (const tab of tabs)
			expect(client.getQueryState(tab)?.isInvalidated).toBe(tab[2] === "owner");
		client.clear();
	});
});
