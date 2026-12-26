import { type QueryClient, queryOptions } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import {
	ApiError,
	ApiNetworkError,
	ApiProtocolError,
	type AuthRole,
	type DashboardPost,
	dashboardTabsKey,
	requestJson,
	UnauthenticatedError,
} from "../api";
import {
	type FetchPublicJsonOptions,
	fetchPublicJson,
	PublicApiProtocolError,
} from "../publicApi";

export const DISCUSSION_STATE_MAX_IDS = 100;

export interface Author {
	id: string | null;
	role: AuthRole | null;
	username: string | null;
	displayName: string | null;
}

export const EMPTY_AUTHOR: Author = {
	id: null,
	role: null,
	username: null,
	displayName: null,
};

export type Vote = 1 | -1;
export type VoteResult = { score: number; viewerVote: Vote | null };

export type Question = VoteResult &
	Omit<DashboardPost, "author"> & {
		author: Author;
		deletedAt: string | null;
	};

export interface PublicQuestion {
	id: string;
	title: string;
	body: string;
	revision: number;
	createdAt: string;
	editedAt: string | null;
}

export interface PublicFeedResponse {
	universitySlug: string;
	items: PublicQuestion[];
}

export interface PublicReply {
	id: string;
	questionId: string;
	parentId: string | null;
	depth: number;
	body: string;
	createdAt: string;
}

export interface PublicRepliesResponse {
	questionId: string;
	items: PublicReply[];
}

export interface QuestionLiveState {
	revision: number;
	editedAt: string | null;
	author: Author;
	score: number;
	viewerVote: Vote | null;
	replyCount: number;
	lastActivityAt: string;
	lockedAt: string | null;
	pinnedAt: string | null;
	canEdit: boolean;
	canDelete: boolean;
	canReply: boolean;
	canVote: boolean;
}

export interface ReplyLiveState {
	questionId: string;
	author: Author;
	score: number;
	viewerVote: Vote | null;
	canReply: boolean;
	canVote: boolean;
	canDelete: boolean;
}

export interface ClosedQuestionNotice {
	id: string;
	createdAt: string;
	deletedAt: string;
	replyCount: number;
}

export interface DiscussionStateResponse {
	universitySlug: string;
	questions: Record<string, QuestionLiveState>;
	replies: Record<string, ReplyLiveState>;
	notices: ClosedQuestionNotice[];
}

export interface DeletedReplyResponse {
	id: string;
	questionId: string;
}

export type Reply = VoteResult & {
	id: string;
	questionId: string;
	parentId: string | null;
	depth: number;
	body: string;
	createdAt: string;
	author: Author;
	live?: ReplyLiveState;
};

export interface ForumThread {
	id: string;
	universitySlug: string;
	createdAt: string;
	title: string;
	body: string;
	revision: number;
	editedAt: string | null;
	deletedAt: string | null;
	lockedAt: string | null;
	replyCount: number | null;
	live?: QuestionLiveState;
	notice?: ClosedQuestionNotice;
}

export interface FeedStateResult {
	requestedQuestionIds: ReadonlySet<string>;
	response: DiscussionStateResponse;
}

export interface ReplyStateResult {
	requestedReplyIds: ReadonlySet<string>;
	response: DiscussionStateResponse;
}

export interface ForumWriteResult<T> {
	data: T;
	cacheRefreshPending: boolean;
}

export type VoteTarget = { slug: string; questionId: string; replyId?: string };

const AUTH_ROLES = new Set<AuthRole>([
	"user",
	"student",
	"alumni",
	"eif",
	"moderator",
	"admin",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
	return value === null || typeof value === "string";
}

function isVoteValue(value: unknown): value is Vote | null {
	return value === null || value === 1 || value === -1;
}

function isAuthRole(value: unknown): value is AuthRole {
	return typeof value === "string" && AUTH_ROLES.has(value as AuthRole);
}

function decodePublicQuestion(value: unknown): PublicQuestion {
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("Public question item must be an object"),
		);
	}
	const { id, title, body, revision, createdAt, editedAt } = value;
	if (
		typeof id !== "string" ||
		typeof title !== "string" ||
		typeof body !== "string" ||
		typeof revision !== "number" ||
		!Number.isInteger(revision) ||
		revision < 1 ||
		typeof createdAt !== "string" ||
		!isNullableString(editedAt)
	) {
		throw new PublicApiProtocolError(new Error("Invalid public question item"));
	}
	return { id, title, body, revision, createdAt, editedAt };
}

function decodePublicFeed(value: unknown): PublicFeedResponse {
	if (
		!isRecord(value) ||
		typeof value.universitySlug !== "string" ||
		!Array.isArray(value.items)
	) {
		throw new PublicApiProtocolError(
			new Error("Invalid public university questions payload"),
		);
	}
	return {
		universitySlug: value.universitySlug,
		items: value.items.map(decodePublicQuestion),
	};
}

function decodePublicReply(value: unknown): PublicReply {
	if (!isRecord(value)) {
		throw new PublicApiProtocolError(
			new Error("Public reply item must be an object"),
		);
	}
	const { id, questionId, parentId, depth, body, createdAt } = value;
	if (
		typeof id !== "string" ||
		typeof questionId !== "string" ||
		!isNullableString(parentId) ||
		typeof depth !== "number" ||
		!Number.isInteger(depth) ||
		depth < 0 ||
		typeof body !== "string" ||
		typeof createdAt !== "string"
	) {
		throw new PublicApiProtocolError(new Error("Invalid public reply item"));
	}
	return { id, questionId, parentId, depth, body, createdAt };
}

function decodePublicReplies(value: unknown): PublicRepliesResponse {
	if (
		!isRecord(value) ||
		typeof value.questionId !== "string" ||
		!Array.isArray(value.items)
	) {
		throw new PublicApiProtocolError(
			new Error("Invalid public question replies payload"),
		);
	}
	return {
		questionId: value.questionId,
		items: value.items.map(decodePublicReply),
	};
}

function decodeAuthor(value: unknown): Author {
	if (!isRecord(value)) {
		throw new ApiProtocolError(new Error("Invalid author payload"));
	}
	const { id, role, username, displayName } = value;
	if (
		!isNullableString(id) ||
		!(role === null || isAuthRole(role)) ||
		!isNullableString(username) ||
		!isNullableString(displayName)
	) {
		throw new ApiProtocolError(new Error("Invalid author fields"));
	}
	return { id, role, username, displayName };
}

function decodeQuestionLiveState(value: unknown): QuestionLiveState {
	if (!isRecord(value)) {
		throw new ApiProtocolError(new Error("Invalid question live state"));
	}
	const {
		revision,
		editedAt,
		author,
		score,
		viewerVote,
		replyCount,
		lastActivityAt,
		lockedAt,
		pinnedAt,
		canEdit,
		canDelete,
		canReply,
		canVote,
	} = value;
	if (
		typeof revision !== "number" ||
		!Number.isInteger(revision) ||
		revision < 1 ||
		!isNullableString(editedAt) ||
		typeof score !== "number" ||
		!Number.isInteger(score) ||
		!isVoteValue(viewerVote) ||
		typeof replyCount !== "number" ||
		!Number.isInteger(replyCount) ||
		replyCount < 0 ||
		typeof lastActivityAt !== "string" ||
		!isNullableString(lockedAt) ||
		!isNullableString(pinnedAt) ||
		typeof canEdit !== "boolean" ||
		typeof canDelete !== "boolean" ||
		typeof canReply !== "boolean" ||
		typeof canVote !== "boolean"
	) {
		throw new ApiProtocolError(new Error("Invalid question live state fields"));
	}
	return {
		revision,
		editedAt,
		author: decodeAuthor(author),
		score,
		viewerVote,
		replyCount,
		lastActivityAt,
		lockedAt,
		pinnedAt,
		canEdit,
		canDelete,
		canReply,
		canVote,
	};
}

function decodeReplyLiveState(value: unknown): ReplyLiveState {
	if (!isRecord(value)) {
		throw new ApiProtocolError(new Error("Invalid reply live state"));
	}
	const {
		questionId,
		author,
		score,
		viewerVote,
		canReply,
		canVote,
		canDelete,
	} = value;
	if (
		typeof questionId !== "string" ||
		typeof score !== "number" ||
		!Number.isInteger(score) ||
		!isVoteValue(viewerVote) ||
		typeof canReply !== "boolean" ||
		typeof canVote !== "boolean" ||
		typeof canDelete !== "boolean"
	) {
		throw new ApiProtocolError(new Error("Invalid reply live state fields"));
	}
	return {
		questionId,
		author: decodeAuthor(author),
		score,
		viewerVote,
		canReply,
		canVote,
		canDelete,
	};
}

function decodeClosedNotice(value: unknown): ClosedQuestionNotice {
	if (!isRecord(value)) {
		throw new ApiProtocolError(new Error("Invalid closed question notice"));
	}
	const { id, createdAt, deletedAt, replyCount } = value;
	if (
		typeof id !== "string" ||
		typeof createdAt !== "string" ||
		typeof deletedAt !== "string" ||
		typeof replyCount !== "number" ||
		!Number.isInteger(replyCount) ||
		replyCount < 1
	) {
		throw new ApiProtocolError(
			new Error("Invalid closed question notice fields"),
		);
	}
	return { id, createdAt, deletedAt, replyCount };
}

function decodeDiscussionState(value: unknown): DiscussionStateResponse {
	if (
		!isRecord(value) ||
		typeof value.universitySlug !== "string" ||
		!isRecord(value.questions) ||
		!isRecord(value.replies) ||
		!Array.isArray(value.notices)
	) {
		throw new ApiProtocolError(new Error("Invalid discussion-state response"));
	}
	const questions: Record<string, QuestionLiveState> = {};
	for (const [id, entry] of Object.entries(value.questions)) {
		questions[id] = decodeQuestionLiveState(entry);
	}
	const replies: Record<string, ReplyLiveState> = {};
	for (const [id, entry] of Object.entries(value.replies)) {
		replies[id] = decodeReplyLiveState(entry);
	}
	return {
		universitySlug: value.universitySlug,
		questions,
		replies,
		notices: value.notices.map(decodeClosedNotice),
	};
}

// Public content query keys: viewer-free and language-independent.
export const publicFeedKey = (slug: string) =>
	["forum-public", "feed", slug] as const;
export const publicRepliesKey = (questionId: string) =>
	["forum-public", "replies", questionId] as const;

// Private query keys live under ["forum", ...] so auth.tsx clears them on login/logout.
const threadKey = (id: string, viewer: string) =>
	["forum", viewer, "question", id] as const;
const feedStatePrefix = (viewer: string, slug: string) =>
	["forum", viewer, "state", slug, "questions"] as const;
const feedStateKey = (viewer: string, slug: string, idsKey: string) =>
	["forum", viewer, "state", slug, "questions", idsKey] as const;
const replyStatePrefix = (viewer: string, slug: string, questionId: string) =>
	["forum", viewer, "state", slug, "replies", questionId] as const;
const replyStateKey = (
	viewer: string,
	slug: string,
	questionId: string,
	idsKey: string,
) => ["forum", viewer, "state", slug, "replies", questionId, idsKey] as const;

const publicFeedPath = (slug: string) =>
	`/api/forum/public/universities/${encodeURIComponent(slug)}/questions`;
const publicRepliesPath = (questionId: string) =>
	`/api/forum/public/questions/${encodeURIComponent(questionId)}/replies`;
const discussionStatePath = (slug: string) =>
	`/api/forum/universities/${encodeURIComponent(slug)}/discussion-state`;
const universityQuestionsPath = (slug: string) =>
	`/api/forum/universities/${encodeURIComponent(slug)}/questions`;
const questionPath = (id: string) =>
	`/api/forum/questions/${encodeURIComponent(id)}`;
const replyPath = (id: string) =>
	`/api/forum/replies/${encodeURIComponent(id)}`;

type FeedPatch =
	{ kind: "upsert"; item: PublicQuestion } | { kind: "delete"; id: string };
type ReplyPatch =
	{ kind: "insert"; item: PublicReply } | { kind: "delete"; id: string };

// Stores ONLY stripped public content patches for committed mutations while
// edge purge delivery is pending or racing. Never holds viewer/private data.
const feedPatches = new Map<string, Map<string, FeedPatch>>();
const replyPatches = new Map<string, Map<string, ReplyPatch>>();
const feedRefreshPending = new Set<string>();
const replyRefreshPending = new Set<string>();
const pendingReloadFeed = new Set<string>();
const pendingReloadReplies = new Set<string>();
const refreshListeners = new Set<() => void>();

function notifyRefreshListeners() {
	for (const listener of refreshListeners) listener();
}

function subscribeRefreshState(listener: () => void) {
	refreshListeners.add(listener);
	return () => {
		refreshListeners.delete(listener);
	};
}

export function useFeedRefreshPending(slug: string): boolean {
	return useSyncExternalStore(
		subscribeRefreshState,
		() => feedRefreshPending.has(slug),
		() => false,
	);
}

export function useRepliesRefreshPending(questionId: string): boolean {
	return useSyncExternalStore(
		subscribeRefreshState,
		() => replyRefreshPending.has(questionId),
		() => false,
	);
}

function compareFeedOrder(a: PublicQuestion, b: PublicQuestion): number {
	const timeDiff = Date.parse(b.createdAt) - Date.parse(a.createdAt);
	if (timeDiff !== 0 && !Number.isNaN(timeDiff)) return timeDiff;
	if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
	return a.id === b.id ? 0 : a.id < b.id ? 1 : -1;
}

function compareReplyOrder(a: PublicReply, b: PublicReply): number {
	const timeDiff = Date.parse(a.createdAt) - Date.parse(b.createdAt);
	if (timeDiff !== 0 && !Number.isNaN(timeDiff)) return timeDiff;
	if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1;
	return a.id === b.id ? 0 : a.id < b.id ? -1 : 1;
}

export function stripToPublicQuestion(q: Question): PublicQuestion {
	return {
		id: q.id,
		title: q.title,
		body: q.body,
		revision: q.revision,
		createdAt: q.createdAt,
		editedAt: q.editedAt,
	};
}

export function stripToPublicReply(r: Reply): PublicReply {
	return {
		id: r.id,
		questionId: r.questionId,
		parentId: r.parentId,
		depth: r.depth,
		body: r.body,
		createdAt: r.createdAt,
	};
}

function recordFeedPatch(slug: string, patch: FeedPatch) {
	let map = feedPatches.get(slug);
	if (!map) {
		map = new Map();
		feedPatches.set(slug, map);
	}
	const key = patch.kind === "upsert" ? patch.item.id : patch.id;
	map.set(key, patch);
}

function recordReplyPatch(questionId: string, patch: ReplyPatch) {
	let map = replyPatches.get(questionId);
	if (!map) {
		map = new Map();
		replyPatches.set(questionId, map);
	}
	const key = patch.kind === "insert" ? patch.item.id : patch.id;
	map.set(key, patch);
}

function applyFeedPatchToItems(
	items: PublicQuestion[],
	patch: FeedPatch,
): PublicQuestion[] {
	if (patch.kind === "delete") {
		return items.filter((item) => item.id !== patch.id);
	}
	const next = items.filter((item) => item.id !== patch.item.id);
	next.push(patch.item);
	next.sort(compareFeedOrder);
	return next;
}

function applyReplyPatchToItems(
	items: PublicReply[],
	patch: ReplyPatch,
): PublicReply[] {
	if (patch.kind === "delete") {
		return items.filter((item) => item.id !== patch.id);
	}
	if (items.some((item) => item.id === patch.item.id)) return items;
	const next = [...items, patch.item];
	next.sort(compareReplyOrder);
	return next;
}

function reconcileFeedWithPatches(
	slug: string,
	response: PublicFeedResponse,
): PublicFeedResponse {
	const map = feedPatches.get(slug);
	if (!map || map.size === 0) {
		if (feedRefreshPending.delete(slug)) notifyRefreshListeners();
		return response;
	}
	const byId = new Map(response.items.map((item) => [item.id, item]));
	let items = response.items;
	for (const [id, patch] of [...map.entries()]) {
		if (patch.kind === "upsert") {
			const existing = byId.get(id);
			if (existing && existing.revision >= patch.item.revision) {
				map.delete(id);
			} else {
				items = applyFeedPatchToItems(items, patch);
			}
		} else {
			if (!byId.has(id)) {
				map.delete(id);
			} else {
				items = applyFeedPatchToItems(items, patch);
			}
		}
	}
	if (map.size === 0) {
		feedPatches.delete(slug);
		if (feedRefreshPending.delete(slug)) notifyRefreshListeners();
	} else {
		const had = feedRefreshPending.has(slug);
		feedRefreshPending.add(slug);
		if (!had) notifyRefreshListeners();
	}
	return items === response.items ? response : { ...response, items };
}

function reconcileRepliesWithPatches(
	questionId: string,
	response: PublicRepliesResponse,
): PublicRepliesResponse {
	const map = replyPatches.get(questionId);
	if (!map || map.size === 0) {
		if (replyRefreshPending.delete(questionId)) notifyRefreshListeners();
		return response;
	}
	const byId = new Map(response.items.map((item) => [item.id, item]));
	let items = response.items;
	for (const [id, patch] of [...map.entries()]) {
		if (patch.kind === "insert") {
			if (byId.has(id)) {
				map.delete(id);
			} else {
				items = applyReplyPatchToItems(items, patch);
			}
		} else {
			if (!byId.has(id)) {
				map.delete(id);
			} else {
				items = applyReplyPatchToItems(items, patch);
			}
		}
	}
	if (map.size === 0) {
		replyPatches.delete(questionId);
		if (replyRefreshPending.delete(questionId)) notifyRefreshListeners();
	} else {
		const had = replyRefreshPending.has(questionId);
		replyRefreshPending.add(questionId);
		if (!had) notifyRefreshListeners();
	}
	return items === response.items ? response : { ...response, items };
}

async function fetchPublicFeed(
	slug: string,
	options?: FetchPublicJsonOptions,
): Promise<PublicFeedResponse> {
	const raw = await fetchPublicJson(publicFeedPath(slug), options);
	return reconcileFeedWithPatches(slug, decodePublicFeed(raw));
}

async function fetchPublicReplies(
	questionId: string,
	options?: FetchPublicJsonOptions,
): Promise<PublicRepliesResponse> {
	const raw = await fetchPublicJson(publicRepliesPath(questionId), options);
	return reconcileRepliesWithPatches(questionId, decodePublicReplies(raw));
}

export function publicFeedOptions(slug: string) {
	return queryOptions({
		queryKey: publicFeedKey(slug),
		queryFn: ({ signal }) => {
			const forceReload = pendingReloadFeed.delete(slug);
			return fetchPublicFeed(slug, {
				signal,
				...(forceReload ? { cache: "reload" as const } : {}),
			});
		},
		staleTime: 0,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
	});
}

export function publicRepliesOptions(questionId: string) {
	return queryOptions({
		queryKey: publicRepliesKey(questionId),
		queryFn: ({ signal }) => {
			const forceReload = pendingReloadReplies.delete(questionId);
			return fetchPublicReplies(questionId, {
				signal,
				...(forceReload ? { cache: "reload" as const } : {}),
			});
		},
		staleTime: 0,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
	});
}

function chunkIds(ids: readonly string[]): string[][] {
	const chunks: string[][] = [];
	for (let i = 0; i < ids.length; i += DISCUSSION_STATE_MAX_IDS) {
		chunks.push(ids.slice(i, i + DISCUSSION_STATE_MAX_IDS));
	}
	return chunks;
}

async function postDiscussionStateChunk(
	slug: string,
	body: {
		questionIds: string[];
		replyIds: string[];
		includeNotices: boolean;
	},
	signal?: AbortSignal,
): Promise<DiscussionStateResponse> {
	const raw = await requestJson<unknown>(discussionStatePath(slug), {
		method: "POST",
		body: JSON.stringify(body),
		signal,
	});
	return decodeDiscussionState(raw);
}

export function feedDiscussionStateOptions(
	slug: string,
	viewerKey: string,
	sortedQuestionIds: readonly string[],
) {
	const idsKey = sortedQuestionIds.join(",");
	return queryOptions({
		queryKey: feedStateKey(viewerKey, slug, idsKey),
		queryFn: async ({ signal }): Promise<FeedStateResult> => {
			const chunks =
				sortedQuestionIds.length === 0 ? [[]] : chunkIds(sortedQuestionIds);
			const responses = await Promise.all(
				chunks.map((ids, index) =>
					postDiscussionStateChunk(
						slug,
						{
							questionIds: ids,
							replyIds: [],
							includeNotices: index === 0,
						},
						signal,
					),
				),
			);
			const questions: Record<string, QuestionLiveState> = {};
			for (const res of responses) {
				Object.assign(questions, res.questions);
			}
			return {
				requestedQuestionIds: new Set(sortedQuestionIds),
				response: {
					universitySlug: slug,
					questions,
					replies: {},
					notices: responses[0]?.notices ?? [],
				},
			};
		},
		staleTime: 0,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
	});
}

export function replyDiscussionStateOptions(
	slug: string,
	questionId: string,
	viewerKey: string,
	sortedReplyIds: readonly string[],
) {
	const idsKey = sortedReplyIds.join(",");
	return queryOptions({
		queryKey: replyStateKey(viewerKey, slug, questionId, idsKey),
		queryFn: async ({ signal }): Promise<ReplyStateResult> => {
			if (sortedReplyIds.length === 0) {
				return {
					requestedReplyIds: new Set(),
					response: {
						universitySlug: slug,
						questions: {},
						replies: {},
						notices: [],
					},
				};
			}
			const chunks = chunkIds(sortedReplyIds);
			const responses = await Promise.all(
				chunks.map((ids) =>
					postDiscussionStateChunk(
						slug,
						{
							questionIds: [],
							replyIds: ids,
							includeNotices: false,
						},
						signal,
					),
				),
			);
			const replies: Record<string, ReplyLiveState> = {};
			for (const res of responses) {
				Object.assign(replies, res.replies);
			}
			return {
				requestedReplyIds: new Set(sortedReplyIds),
				response: {
					universitySlug: slug,
					questions: {},
					replies,
					notices: [],
				},
			};
		},
		staleTime: 0,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
	});
}

export function questionOptions(id: string, viewer?: string) {
	return queryOptions({
		queryKey: threadKey(id, viewer ?? "guest"),
		queryFn: ({ signal }) =>
			requestJson<Question>(questionPath(id), { signal }),
		retry: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
}

interface ProblemDetails {
	title?: unknown;
	detail?: unknown;
	code?: unknown;
	field?: unknown;
}

/**
 * Header-aware private write helper so forum mutations can read
 * `X-Cache-Refresh: pending` without modifying shared `lib/api.ts`.
 */
async function requestForumWrite<T>(
	path: string,
	init: RequestInit = {},
): Promise<ForumWriteResult<T>> {
	if (typeof window === "undefined") {
		throw new Error("The browser API client cannot run during SSR");
	}

	let response: Response;
	try {
		response = await fetch(path, {
			...init,
			credentials: "include",
			cache: "no-store",
			headers: {
				Accept: "application/json",
				...(init.body ? { "Content-Type": "application/json" } : {}),
				...init.headers,
			},
		});
	} catch (cause) {
		throw new ApiNetworkError(cause);
	}

	let payload: unknown;
	try {
		payload = await response.json();
	} catch (cause) {
		if (response.ok) throw new ApiProtocolError(cause);
		payload = undefined;
	}

	if (!response.ok) {
		const details = isRecord(payload) ? (payload as ProblemDetails) : undefined;
		const message =
			(typeof details?.detail === "string" && details.detail) ||
			(typeof details?.title === "string" && details.title) ||
			`API request failed (${response.status})`;
		const code = typeof details?.code === "string" ? details.code : undefined;
		const field =
			typeof details?.field === "string" ? details.field : undefined;
		if (response.status === 401)
			throw new UnauthenticatedError(message, code, field);
		throw new ApiError(message, response.status, code, field);
	}

	const cacheRefreshPending =
		response.headers.get("x-cache-refresh")?.toLowerCase() === "pending";
	return { data: payload as T, cacheRefreshPending };
}

export function writeQuestion(
	slug: string,
	input: { title: string; content: string },
	original?: Pick<Question, "id" | "revision">,
): Promise<ForumWriteResult<Question>> {
	return requestForumWrite<Question>(
		original ? questionPath(original.id) : universityQuestionsPath(slug),
		{
			method: original ? "PATCH" : "POST",
			body: JSON.stringify({
				title: input.title.trim(),
				body: input.content.trim(),
				...(original ? { revision: original.revision } : {}),
			}),
		},
	);
}

export function deleteQuestion(
	id: string,
): Promise<ForumWriteResult<Question>> {
	return requestForumWrite<Question>(questionPath(id), { method: "DELETE" });
}

export function postReply(
	id: string,
	body: string,
	parentId?: string,
): Promise<ForumWriteResult<Reply>> {
	return requestForumWrite<Reply>(`${questionPath(id)}/replies`, {
		method: "POST",
		body: JSON.stringify({ body: body.trim(), parentId }),
	});
}

export function deleteReply(
	id: string,
): Promise<ForumWriteResult<DeletedReplyResponse>> {
	return requestForumWrite<DeletedReplyResponse>(replyPath(id), {
		method: "DELETE",
	});
}

export function writeVote(
	{ questionId, replyId }: VoteTarget,
	value: Vote | null,
) {
	const path = replyId ? replyPath(replyId) : questionPath(questionId);
	return requestJson<VoteResult>(
		`${path}/votes`,
		value === null
			? { method: "DELETE" }
			: { method: "POST", body: JSON.stringify({ voteValue: value }) },
	);
}

export function applyVote(
	client: QueryClient,
	viewer: string,
	{ slug, questionId, replyId }: VoteTarget,
	result: VoteResult,
) {
	if (replyId) {
		client.setQueriesData<ReplyStateResult>(
			{ queryKey: replyStatePrefix(viewer, slug, questionId) },
			(old) => {
				if (!old) return old;
				const current = old.response.replies[replyId];
				if (!current) return old;
				return {
					...old,
					response: {
						...old.response,
						replies: {
							...old.response.replies,
							[replyId]: { ...current, ...result },
						},
					},
				};
			},
		);
	} else {
		client.setQueryData<Question>(
			threadKey(questionId, viewer),
			(old) => old && { ...old, ...result },
		);
		client.setQueriesData<FeedStateResult>(
			{ queryKey: feedStatePrefix(viewer, slug) },
			(old) => {
				if (!old) return old;
				const current = old.response.questions[questionId];
				if (!current) return old;
				return {
					...old,
					response: {
						...old.response,
						questions: {
							...old.response.questions,
							[questionId]: { ...current, ...result },
						},
					},
				};
			},
		);
	}
	void client.invalidateQueries({
		queryKey: dashboardTabsKey,
		predicate: (query) =>
			query.queryKey[dashboardTabsKey.length + 1] ===
			(replyId ? "replies" : "posts"),
		refetchType: "none",
	});
}

/**
 * Refreshes ONLY private discussion-state caches for the affected scope.
 * Never invalidates public content caches or unrelated threads.
 */
export function refreshDiscussionState(
	client: QueryClient,
	viewer: string,
	slug: string,
	questionIdForReplies?: string,
) {
	void client.invalidateQueries({ queryKey: feedStatePrefix(viewer, slug) });
	if (questionIdForReplies) {
		void client.invalidateQueries({
			queryKey: replyStatePrefix(viewer, slug, questionIdForReplies),
		});
	}
}

export function refreshQuestionEditError(
	client: QueryClient,
	viewer: string,
	slug: string,
) {
	void client.invalidateQueries({ queryKey: feedStatePrefix(viewer, slug) });
	void client.invalidateQueries({
		queryKey: [...dashboardTabsKey, viewer, "posts"],
	});
}

function hasActiveObserver(
	client: QueryClient,
	queryKey: readonly unknown[],
): boolean {
	const query = client.getQueryCache().find({ queryKey, exact: true });
	return !!query && query.getObserversCount() > 0;
}

async function forceReloadPublicFeed(client: QueryClient, slug: string) {
	pendingReloadFeed.delete(slug);
	try {
		await client.fetchQuery({
			queryKey: publicFeedKey(slug),
			queryFn: ({ signal }) =>
				fetchPublicFeed(slug, { signal, cache: "reload" }),
			staleTime: 0,
		});
	} catch {
		const had = feedRefreshPending.has(slug);
		feedRefreshPending.add(slug);
		if (!had) notifyRefreshListeners();
	}
}

async function forceReloadPublicReplies(
	client: QueryClient,
	questionId: string,
) {
	pendingReloadReplies.delete(questionId);
	try {
		await client.fetchQuery({
			queryKey: publicRepliesKey(questionId),
			queryFn: ({ signal }) =>
				fetchPublicReplies(questionId, { signal, cache: "reload" }),
			staleTime: 0,
		});
	} catch {
		const had = replyRefreshPending.has(questionId);
		replyRefreshPending.add(questionId);
		if (!had) notifyRefreshListeners();
	}
}

export async function retryPublicFeedRefresh(
	client: QueryClient,
	slug: string,
	viewerKey: string,
) {
	await forceReloadPublicFeed(client, slug);
	void client.invalidateQueries({
		queryKey: feedStatePrefix(viewerKey, slug),
	});
}

export async function retryPublicRepliesRefresh(
	client: QueryClient,
	slug: string,
	questionId: string,
	viewerKey: string,
) {
	await forceReloadPublicReplies(client, questionId);
	void client.invalidateQueries({
		queryKey: replyStatePrefix(viewerKey, slug, questionId),
	});
	void client.invalidateQueries({
		queryKey: feedStatePrefix(viewerKey, slug),
	});
}

export async function refreshThreadRepliesOnParentError(
	client: QueryClient,
	slug: string,
	questionId: string,
	viewerKey: string,
) {
	await forceReloadPublicReplies(client, questionId);
	void client.invalidateQueries({
		queryKey: replyStatePrefix(viewerKey, slug, questionId),
	});
}

export async function reconcileQuestionWrite(
	client: QueryClient,
	owner: string,
	item: Question,
	kind: "create" | "edit" | "delete",
	cacheRefreshPending: boolean,
) {
	const { id, universitySlug: slug } = item;
	const feedKey = publicFeedKey(slug);
	await Promise.all([
		client.cancelQueries({ queryKey: feedKey, exact: true }),
		client.cancelQueries({ queryKey: feedStatePrefix(owner, slug) }),
		client.cancelQueries({ queryKey: threadKey(id, owner), exact: true }),
	]);

	const patch: FeedPatch =
		kind === "delete"
			? { kind: "delete", id }
			: { kind: "upsert", item: stripToPublicQuestion(item) };
	recordFeedPatch(slug, patch);

	const previousFeed = client.getQueryData<PublicFeedResponse>(feedKey);
	const wasInFeed = previousFeed?.items.some((q) => q.id === id) ?? false;
	if (previousFeed) {
		client.setQueryData<PublicFeedResponse>(feedKey, {
			...previousFeed,
			items: applyFeedPatchToItems(previousFeed.items, patch),
		});
	}

	// Update private single-question cache if present.
	client.setQueryData<Question>(threadKey(id, owner), (old) =>
		old ? item : old,
	);

	// Keep public cache strictly free of private fields; update private feed-state
	// cleanly without triggering duplicate POSTs when visible IDs change.
	const feedActive = hasActiveObserver(client, feedKey);
	const feedIdsChanged =
		feedActive &&
		((kind === "create" && !wasInFeed) || (kind === "delete" && wasInFeed));

	if (cacheRefreshPending) {
		const had = feedRefreshPending.has(slug);
		feedRefreshPending.add(slug);
		pendingReloadFeed.add(slug);
		if (!had) notifyRefreshListeners();
	} else if (feedActive) {
		void forceReloadPublicFeed(client, slug);
	} else {
		pendingReloadFeed.add(slug);
	}

	void client.invalidateQueries({
		queryKey: feedStatePrefix(owner, slug),
		refetchType: feedIdsChanged ? "none" : "active",
	});
	if (kind === "delete" && item.replyCount > 0) {
		// Refresh live permissions on an already-expanded thread (marks closed
		// while preserving reply-author canDelete) without refetching public R(id).
		void client.invalidateQueries({
			queryKey: replyStatePrefix(owner, slug, id),
		});
	}
	void client.invalidateQueries({
		queryKey: [...dashboardTabsKey, owner, "posts"],
	});
	if (kind === "delete") {
		void client.invalidateQueries({
			queryKey: [...dashboardTabsKey, owner, "replies"],
		});
	}
}

export async function reconcileReplyCreate(
	client: QueryClient,
	owner: string,
	slug: string,
	reply: Reply,
	cacheRefreshPending: boolean,
) {
	const { questionId } = reply;
	const repliesKey = publicRepliesKey(questionId);
	await Promise.all([
		client.cancelQueries({ queryKey: repliesKey, exact: true }),
		client.cancelQueries({
			queryKey: replyStatePrefix(owner, slug, questionId),
		}),
	]);

	const patch: ReplyPatch = {
		kind: "insert",
		item: stripToPublicReply(reply),
	};
	recordReplyPatch(questionId, patch);

	const previousReplies =
		client.getQueryData<PublicRepliesResponse>(repliesKey);
	const repliesActive = hasActiveObserver(client, repliesKey);
	if (previousReplies) {
		client.setQueryData<PublicRepliesResponse>(repliesKey, {
			...previousReplies,
			items: applyReplyPatchToItems(previousReplies.items, patch),
		});
	}

	if (cacheRefreshPending) {
		const had = replyRefreshPending.has(questionId);
		replyRefreshPending.add(questionId);
		pendingReloadReplies.add(questionId);
		if (!had) notifyRefreshListeners();
	} else if (repliesActive) {
		void forceReloadPublicReplies(client, questionId);
	} else {
		// Thread is about to expand; its single useQuery read will use cache:'reload'.
		pendingReloadReplies.add(questionId);
	}

	// Visible reply IDs for this thread changed; mark old reply-state stale
	// without firing a duplicate POST before re-render.
	void client.invalidateQueries({
		queryKey: replyStatePrefix(owner, slug, questionId),
		refetchType: "none",
	});
	// Refresh private feed-state to receive the exact DB-trigger replyCount.
	void client.invalidateQueries({
		queryKey: feedStatePrefix(owner, slug),
	});
	void client.invalidateQueries({
		queryKey: [...dashboardTabsKey, owner, "replies"],
	});
	void client.invalidateQueries({
		queryKey: [...dashboardTabsKey, owner, "posts"],
		refetchType: "none",
	});
}

export async function reconcileReplyDelete(
	client: QueryClient,
	owner: string,
	slug: string,
	deleted: DeletedReplyResponse,
	cacheRefreshPending: boolean,
) {
	const { id, questionId } = deleted;
	const repliesKey = publicRepliesKey(questionId);
	await Promise.all([
		client.cancelQueries({ queryKey: repliesKey, exact: true }),
		client.cancelQueries({
			queryKey: replyStatePrefix(owner, slug, questionId),
		}),
	]);

	const patch: ReplyPatch = { kind: "delete", id };
	recordReplyPatch(questionId, patch);

	const previousReplies =
		client.getQueryData<PublicRepliesResponse>(repliesKey);
	const repliesActive = hasActiveObserver(client, repliesKey);
	if (previousReplies) {
		client.setQueryData<PublicRepliesResponse>(repliesKey, {
			...previousReplies,
			items: applyReplyPatchToItems(previousReplies.items, patch),
		});
	}

	if (cacheRefreshPending) {
		const had = replyRefreshPending.has(questionId);
		replyRefreshPending.add(questionId);
		pendingReloadReplies.add(questionId);
		if (!had) notifyRefreshListeners();
	} else if (repliesActive) {
		void forceReloadPublicReplies(client, questionId);
	} else {
		pendingReloadReplies.add(questionId);
	}

	void client.invalidateQueries({
		queryKey: replyStatePrefix(owner, slug, questionId),
		refetchType: "none",
	});
	// Refresh private feed-state so replyCount updates and a closed notice
	// disappears when its last reply is deleted.
	void client.invalidateQueries({
		queryKey: feedStatePrefix(owner, slug),
	});
	void client.invalidateQueries({
		queryKey: [...dashboardTabsKey, owner, "replies"],
	});
	void client.invalidateQueries({
		queryKey: [...dashboardTabsKey, owner, "posts"],
		refetchType: "none",
	});
}
