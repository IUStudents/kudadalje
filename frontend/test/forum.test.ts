import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import bs from "../content/locale/bs/universityDetail.json";
import profile from "../content/locale/en/profile.json";
import en from "../content/locale/en/universityDetail.json";
import { replyCount } from "../src/components/universities/ForumThreadCard";
import {
	applyVote,
	type FeedStateResult,
	feedDiscussionStateOptions,
	type PublicFeedResponse,
	type PublicRepliesResponse,
	publicFeedKey,
	publicRepliesKey,
	type Question,
	questionOptions,
	type Reply,
	type ReplyStateResult,
	reconcileQuestionWrite,
	reconcileReplyCreate,
	reconcileReplyDelete,
	replyDiscussionStateOptions,
} from "../src/lib/forum/api";
import { resolveForumIntent } from "../src/lib/forum/intent";
import { replyTree } from "../src/lib/forum/replies";

const id = "0192f0c2-0000-7000-8000-000000000001";
const otherId = "0192f0c2-0000-7000-8000-000000000009";
const parentReplyId = "0192f0c2-0000-7000-8000-000000000002";
const childReplyId = "0192f0c2-0000-7000-8000-000000000003";

describe("live forum", () => {
	it("returns guests to the selected reply only with a valid question and parent", () => {
		const destination = {
			uni: "ius",
			faculty: "fba",
			question: id,
			parentId: parentReplyId,
		};
		expect(resolveForumIntent(destination, "en")).toMatchObject({
			search: { question: id, faculty: "fba" },
			hash: `reply-${parentReplyId}`,
		});
		expect(
			resolveForumIntent({ uni: "ius", parentId: parentReplyId }, "bs"),
		).toBeUndefined();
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

	it("updates only the voting account’s private discussion-state without touching public caches", () => {
		const client = new QueryClient();
		const viewer = "member";
		const target = { slug: "ius", questionId: id };
		const author = {
			id: "author",
			username: "author",
			displayName: "Ana K.",
			role: "student" as const,
		};
		const feedStateKey = feedDiscussionStateOptions("ius", viewer, [
			id,
			otherId,
		]).queryKey;
		const otherFeedStateKey = feedDiscussionStateOptions("ius", "other", [
			id,
			otherId,
		]).queryKey;
		const detail = questionOptions(id, viewer).queryKey;
		const other = questionOptions(id, "other").queryKey;
		const replyStateKey = replyDiscussionStateOptions("ius", id, viewer, [
			parentReplyId,
			childReplyId,
		]).queryKey;
		const pubFeedKey = publicFeedKey("ius");
		const pubRepliesKey = publicRepliesKey(id);

		const pubFeed: PublicFeedResponse = {
			universitySlug: "ius",
			items: [
				{
					id,
					title: "Q1",
					body: "Body",
					revision: 1,
					createdAt: "2026-12-26T10:00:00.000Z",
					editedAt: null,
				},
			],
		};
		const pubReplies: PublicRepliesResponse = {
			questionId: id,
			items: [
				{
					id: parentReplyId,
					questionId: id,
					parentId: null,
					depth: 0,
					body: "Parent",
					createdAt: "2026-12-26T10:01:00.000Z",
				},
				{
					id: childReplyId,
					questionId: id,
					parentId: parentReplyId,
					depth: 1,
					body: "Child",
					createdAt: "2026-12-26T10:02:00.000Z",
				},
			],
		};
		client.setQueryData(pubFeedKey, pubFeed);
		client.setQueryData(pubRepliesKey, pubReplies);

		const initialFeedState: FeedStateResult = {
			requestedQuestionIds: new Set([id, otherId]),
			response: {
				universitySlug: "ius",
				questions: {
					[id]: {
						revision: 1,
						editedAt: null,
						author,
						score: 0,
						viewerVote: null,
						replyCount: 2,
						lastActivityAt: "2026-12-26T10:02:00.000Z",
						lockedAt: null,
						pinnedAt: null,
						canEdit: false,
						canDelete: false,
						canReply: true,
						canVote: true,
					},
					[otherId]: {
						revision: 1,
						editedAt: null,
						author,
						score: 5,
						viewerVote: null,
						replyCount: 0,
						lastActivityAt: "2026-12-26T10:00:00.000Z",
						lockedAt: null,
						pinnedAt: null,
						canEdit: false,
						canDelete: false,
						canReply: true,
						canVote: true,
					},
				},
				replies: {},
				notices: [],
			},
		};
		client.setQueryData(feedStateKey, initialFeedState);
		client.setQueryData(otherFeedStateKey, initialFeedState);

		const question = { id, score: 0, viewerVote: null };
		for (const k of [detail, other]) client.setQueryData([...k], question);

		const initialReplyState: ReplyStateResult = {
			requestedReplyIds: new Set([parentReplyId, childReplyId]),
			response: {
				universitySlug: "ius",
				questions: {},
				replies: {
					[parentReplyId]: {
						questionId: id,
						author,
						score: 0,
						viewerVote: null,
						canReply: true,
						canVote: true,
						canDelete: false,
					},
					[childReplyId]: {
						questionId: id,
						author,
						score: 0,
						viewerVote: null,
						canReply: true,
						canVote: true,
						canDelete: false,
					},
				},
				notices: [],
			},
		};
		client.setQueryData(replyStateKey, initialReplyState);

		const posts = ["dashboard", "tabs", "author", "posts", "en", 20];
		const replies = ["dashboard", "tabs", "author", "replies", "en", 20];
		for (const tab of [posts, replies]) client.setQueryData(tab, {});

		applyVote(client, viewer, target, { score: -2, viewerVote: -1 });

		expect(client.getQueryData(detail)).toMatchObject({
			score: -2,
			viewerVote: -1,
		});
		expect(client.getQueryData(other)).toEqual(question);
		expect(
			client.getQueryData<FeedStateResult>(feedStateKey)?.response.questions[id]
				?.score,
		).toBe(-2);
		expect(
			client.getQueryData<FeedStateResult>(otherFeedStateKey)?.response
				.questions[id]?.score,
		).toBe(0);
		expect(client.getQueryState(pubFeedKey)?.isInvalidated).toBe(false);
		expect(client.getQueryState(pubRepliesKey)?.isInvalidated).toBe(false);
		expect(client.getQueryState(posts)?.isInvalidated).toBe(true);
		expect(client.getQueryState(replies)?.isInvalidated).toBe(false);

		applyVote(
			client,
			viewer,
			{ ...target, replyId: childReplyId },
			{ score: 3, viewerVote: 1 },
		);
		expect(
			client.getQueryData<ReplyStateResult>(replyStateKey)?.response.replies[
				childReplyId
			]?.viewerVote,
		).toBe(1);
		expect(
			client.getQueryData<ReplyStateResult>(replyStateKey)?.response.replies[
				parentReplyId
			]?.viewerVote,
		).toBeNull();
		expect(client.getQueryState(pubFeedKey)?.isInvalidated).toBe(false);
		expect(client.getQueryState(pubRepliesKey)?.isInvalidated).toBe(false);
		expect(client.getQueryState(replies)?.isInvalidated).toBe(true);
		client.clear();
	});

	it("strips private fields on reply create/delete, preserves surviving children and scopes invalidation", async () => {
		const client = new QueryClient();
		const pubFeed = publicFeedKey("ius");
		const pubReplies = publicRepliesKey(id);
		const siblingReplies = publicRepliesKey(otherId);
		const author = {
			id: "owner",
			displayName: "Ana K.",
			username: "ana",
			role: "user" as const,
		};
		const parentReply: Reply = {
			author,
			id: parentReplyId,
			score: 5,
			viewerVote: 1,
			parentId: null,
			depth: 0,
			questionId: id,
			body: "Parent reply",
			createdAt: "2026-12-26T10:01:00.000Z",
		};
		const childReply: Reply = {
			author,
			id: childReplyId,
			score: 2,
			viewerVote: null,
			parentId: parentReplyId,
			depth: 1,
			questionId: id,
			body: "Child reply",
			createdAt: "2026-12-26T10:02:00.000Z",
		};

		client.setQueryData<PublicFeedResponse>(pubFeed, {
			universitySlug: "ius",
			items: [],
		});
		client.setQueryData<PublicRepliesResponse>(pubReplies, {
			questionId: id,
			items: [],
		});
		client.setQueryData<PublicRepliesResponse>(siblingReplies, {
			questionId: otherId,
			items: [],
		});

		const replyTabs = ["owner", "other"].flatMap((owner) =>
			["en", "bs"].map((locale) => [
				"dashboard",
				"tabs",
				owner,
				"replies",
				locale,
				20,
			]),
		);
		for (const tab of replyTabs) client.setQueryData(tab, {});

		await reconcileReplyCreate(client, "owner", "ius", parentReply, true);
		await reconcileReplyCreate(client, "owner", "ius", childReply, true);

		const stored = client.getQueryData<PublicRepliesResponse>(pubReplies);
		expect(stored?.items).toEqual([
			{
				id: parentReplyId,
				questionId: id,
				parentId: null,
				depth: 0,
				body: "Parent reply",
				createdAt: "2026-12-26T10:01:00.000Z",
			},
			{
				id: childReplyId,
				questionId: id,
				parentId: parentReplyId,
				depth: 1,
				body: "Child reply",
				createdAt: "2026-12-26T10:02:00.000Z",
			},
		]);
		// Public cache must never contain private fields.
		expect("author" in (stored?.items[0] ?? {})).toBe(false);
		expect("viewerVote" in (stored?.items[0] ?? {})).toBe(false);
		expect(client.getQueryState(pubFeed)?.isInvalidated).toBe(false);
		expect(client.getQueryState(siblingReplies)?.isInvalidated).toBe(false);
		for (const tab of replyTabs) {
			expect(client.getQueryState(tab)?.isInvalidated).toBe(tab[2] === "owner");
		}

		// Delete parent reply: surviving child stays intact, unrelated caches untouched.
		await reconcileReplyDelete(
			client,
			"owner",
			"ius",
			{ id: parentReplyId, questionId: id },
			true,
		);
		expect(
			client
				.getQueryData<PublicRepliesResponse>(pubReplies)
				?.items.map((r) => r.id),
		).toEqual([childReplyId]);
		expect(client.getQueryState(pubFeed)?.isInvalidated).toBe(false);
		expect(client.getQueryState(siblingReplies)?.isInvalidated).toBe(false);

		// Question write strips private fields and never invalidates sibling reply caches.
		const q: Question = {
			id,
			universitySlug: "ius",
			universityId: "uni",
			author,
			body: "Question body",
			revision: 1,
			title: "Question",
			createdAt: "2026-12-26T10:00:00.000Z",
			lastActivityAt: "2026-12-26T10:00:00.000Z",
			editedAt: null,
			deletedAt: null,
			lockedAt: null,
			pinnedAt: null,
			status: "visible",
			score: 7,
			viewerVote: 1,
			replyCount: 1,
		};
		await reconcileQuestionWrite(client, "owner", q, "create", true);
		const storedFeed = client.getQueryData<PublicFeedResponse>(pubFeed);
		expect(storedFeed?.items).toEqual([
			{
				id,
				title: "Question",
				body: "Question body",
				revision: 1,
				createdAt: "2026-12-26T10:00:00.000Z",
				editedAt: null,
			},
		]);
		expect("author" in (storedFeed?.items[0] ?? {})).toBe(false);
		expect("score" in (storedFeed?.items[0] ?? {})).toBe(false);
		expect(client.getQueryState(pubReplies)?.isInvalidated).toBe(false);
		expect(client.getQueryState(siblingReplies)?.isInvalidated).toBe(false);
		client.clear();
	});
});
