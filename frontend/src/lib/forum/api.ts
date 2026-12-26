import {
	type InfiniteData,
	infiniteQueryOptions,
	type QueryClient,
	queryOptions,
} from "@tanstack/react-query";
import {
	type AuthRole,
	type DashboardPost,
	dashboardTabsKey,
	requestJson,
} from "../api";

export interface Author {
	id: string | null;
	role: AuthRole | null;
	username: string | null;
	displayName: string | null;
}
export type Vote = 1 | -1;
export type VoteResult = { score: number; viewerVote: Vote | null };
export type Question = VoteResult &
	Omit<DashboardPost, "author"> & {
		author: Author;
		deletedAt: string | null;
	};
export type Reply = VoteResult & {
	id: string;
	questionId: string;
	parentId: string | null;
	depth: number;
	body: string;
	createdAt: string;
	author: Author;
};
type Page = {
	items: Question[];
	total: number;
	page: number;
	pageSize: number;
};
const feed = (slug: string, viewer?: string) =>
	["forum", viewer ?? null, "feed", slug] as const;
const thread = (id: string, viewer?: string) =>
	["forum", viewer ?? null, "question", id] as const;
const replies = (id: string, viewer?: string) =>
	["forum", viewer ?? null, "replies", id] as const;
const university = (slug: string) =>
	`/api/forum/universities/${slug}/questions`;
const question = (id: string) => `/api/forum/questions/${id}`;
export function feedOptions(slug: string, viewer?: string) {
	return infiniteQueryOptions({
		queryKey: feed(slug, viewer),
		initialPageParam: 1,
		queryFn: ({ pageParam, signal }) =>
			requestJson<Page>(
				`${university(slug)}?page=${pageParam}&pageSize=20&sort=recent`,
				{ signal },
			),
		getNextPageParam: (last) =>
			last.items.length && last.page * last.pageSize < last.total
				? last.page + 1
				: undefined,
		retry: false,
	});
}
export function questionOptions(id: string, viewer?: string) {
	return queryOptions({
		queryKey: thread(id, viewer),
		queryFn: ({ signal }) => requestJson<Question>(question(id), { signal }),
		retry: false,
	});
}
export function repliesOptions(id: string, viewer?: string) {
	return queryOptions({
		queryKey: replies(id, viewer),
		queryFn: ({ signal }) =>
			requestJson<Reply[]>(`${question(id)}/replies`, { signal }),
		retry: false,
		staleTime: 30000,
	});
}

export function writeQuestion(
	slug: string,
	input: { title: string; content: string },
	original?: Pick<Question, "id" | "revision">,
) {
	return requestJson<Question>(
		original ? question(original.id) : university(slug),
		{
			method: original ? "PATCH" : "POST",
			body: JSON.stringify({
				title: input.title.trim(),
				body: input.content.trim(),
				revision: original?.revision,
			}),
		},
	);
}
export function deleteQuestion(id: string) {
	return requestJson<Question>(question(id), { method: "DELETE" });
}
export function postReply(id: string, body: string, parentId?: string) {
	return requestJson<Reply>(`${question(id)}/replies`, {
		method: "POST",
		body: JSON.stringify({ body: body.trim(), parentId }),
	});
}

export type VoteTarget = { slug: string; questionId: string; replyId?: string };
export function writeVote(
	{ questionId, replyId }: VoteTarget,
	value: Vote | null,
) {
	const path = replyId ? `/api/forum/replies/${replyId}` : question(questionId);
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
		client.setQueryData<Reply[]>(replies(questionId, viewer), (old) =>
			old?.map((r) => (r.id === replyId ? { ...r, ...result } : r)),
		);
	} else {
		client.setQueryData<Question>(
			thread(questionId, viewer),
			(old) => old && { ...old, ...result },
		);
		client.setQueryData<InfiniteData<Page>>(
			feed(slug, viewer),
			(old) =>
				old && {
					...old,
					pages: old.pages.map((page) => ({
						...page,
						items: page.items.map((q) =>
							q.id === questionId ? { ...q, ...result } : q,
						),
					})),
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

export function refreshForum(
	client: QueryClient,
	slug: string,
	id: string,
	owner: string,
) {
	for (const queryKey of [
		feed(slug, owner),
		thread(id, owner),
		replies(id, owner),
		...["posts", "replies"].map((tab) => [...dashboardTabsKey, owner, tab]),
	])
		void client.invalidateQueries({ queryKey });
}

export async function reconcile(
	client: QueryClient,
	owner: string,
	item: Question,
	kind: "create" | "edit" | "delete" | "reply",
	reply?: Reply,
) {
	const { id, universitySlug: slug } = item;
	await Promise.all(
		[feed(slug, owner), thread(id, owner), replies(id, owner)].map((queryKey) =>
			client.cancelQueries({ queryKey }),
		),
	);
	const removed = item.deletedAt !== null && item.replyCount === 0;
	if (reply) {
		// Never replace an unloaded list with a partial one.
		client.setQueryData<Reply[]>(replies(id, owner), (old) =>
			old && !old.some((r) => r.id === reply.id) ? [...old, reply] : old,
		);
	}
	const update = (old: Question) =>
		reply
			? { ...old, replyCount: Math.max(old.replyCount, item.replyCount + 1) }
			: item;
	client.setQueryData<Question>(thread(id, owner), (old) =>
		removed ? item : update(old ?? item),
	);
	client.setQueryData<InfiniteData<Page>>(
		feed(slug, owner),
		(old) =>
			old && {
				...old,
				pages: old.pages.map((page, i) => ({
					...page,
					items:
						kind === "create" && i === 0
							? [item, ...page.items.filter((q) => q.id !== id)]
							: page.items
									.filter((q) => !removed || q.id !== id)
									.map((q) => (q.id === id ? update(q) : q)),
				})),
			},
	);
	refreshForum(client, slug, id, owner);
}
