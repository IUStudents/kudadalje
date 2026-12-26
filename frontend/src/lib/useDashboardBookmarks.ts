import {
	type InfiniteData,
	type UseInfiniteQueryResult,
	useInfiniteQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	DASHBOARD_TAB_PAGE_SIZE,
	type DashboardBookmark,
	dashboardTabOptions,
	getMyBookmarks,
	type PaginatedDashboardBookmarks,
	UnauthenticatedError,
} from "./api";
import { useAuth } from "./auth";
import {
	removeMyBookmark,
	runBookmarkWrite,
	saveMyBookmark,
	waitForBookmarkWrites,
} from "./bookmarks";
import { dashboardBookmarkTarget } from "./bookmarkTarget";

type DashboardBookmarkQuery = UseInfiniteQueryResult<
	InfiniteData<PaginatedDashboardBookmarks>
>;

type RemovalRecord = {
	item: DashboardBookmark;
	index: number;
	page: number;
	baseTotal: number;
	status: "deleting" | "removed" | "restoring";
};

export type DashboardBookmarksMessages = {
	removed: string;
	removeError: string;
	undoError: string;
};

export type DashboardBookmarksBranch = {
	query: DashboardBookmarkQuery;
	items: DashboardBookmark[];
	total: number;
	pendingKeys: ReadonlySet<string>;
	removedId?: string;
	message?: string;
	undoPending: boolean;
	isLoadingMore: boolean;
	hasNextPage: boolean;
	loadMoreError: boolean;
	onRemove: (key: string) => Promise<void>;
	onUndo: () => Promise<void>;
	onLoadMore: () => Promise<void>;
	isPending: boolean;
};

function bookmarkKey(item: DashboardBookmark) {
	return `${item.type}:${item.id}`;
}

function mergePages(
	data: InfiniteData<PaginatedDashboardBookmarks> | undefined,
): DashboardBookmark[] {
	const result: DashboardBookmark[] = [];
	const seen = new Set<string>();
	for (const page of data?.pages ?? []) {
		for (const item of page.items) {
			const key = bookmarkKey(item);
			if (seen.has(key)) continue;
			seen.add(key);
			result.push(item);
		}
	}
	return result;
}

export function useDashboardBookmarks({
	ownerId,
	locale,
	active,
	messages,
}: {
	ownerId?: string;
	locale: "bs" | "en";
	active: boolean;
	messages: DashboardBookmarksMessages;
}): DashboardBookmarksBranch {
	const client = useQueryClient();
	const auth = useAuth();
	const recordsRef = useRef<Record<string, RemovalRecord>>({});
	const visitRef = useRef(0);
	const previousOwner = useRef<string | undefined>(undefined);
	const dirtyFromPage = useRef<number | undefined>(undefined);
	const loadingMore = useRef(false);
	const [loadingMoreState, setLoadingMoreState] = useState(false);
	const [records, setRecords] = useState<Record<string, RemovalRecord>>({});
	const [notice, setNotice] = useState<{
		id?: string;
		message: string;
		canUndo: boolean;
	}>();
	const [loadMoreError, setLoadMoreError] = useState(false);

	const options = useMemo(
		() =>
			dashboardTabOptions(
				ownerId ?? "dashboard-bookmarks-disabled",
				"bookmarks",
				locale,
			),
		[locale, ownerId],
	);
	const query = useInfiniteQuery({
		...options,
		enabled: active && !!ownerId,
		queryFn: async ({ pageParam, signal }) => {
			if (!ownerId) throw new Error("Dashboard bookmarks query is disabled");
			await waitForBookmarkWrites(client, ownerId, "dashboard");
			return getMyBookmarks(pageParam, DASHBOARD_TAB_PAGE_SIZE, locale, signal);
		},
	}) as unknown as DashboardBookmarkQuery;

	useEffect(() => {
		if (previousOwner.current && previousOwner.current !== ownerId) {
			client.removeQueries({
				queryKey: ["dashboard", "tabs", previousOwner.current, "bookmarks"],
			});
			visitRef.current++;
			recordsRef.current = {};
			dirtyFromPage.current = undefined;
			setRecords({});
			setNotice(undefined);
		}
		previousOwner.current = ownerId;
	}, [client, ownerId]);

	useEffect(() => {
		if (active && ownerId) return undefined;
		visitRef.current++;
		recordsRef.current = {};
		dirtyFromPage.current = undefined;
		setRecords({});
		setNotice(undefined);
		if (ownerId) {
			const key = options.queryKey;
			void client.cancelQueries({ queryKey: key });
			client.removeQueries({ queryKey: key, exact: true });
		}
		return undefined;
	}, [active, client, options.queryKey, ownerId]);

	const rawItems = useMemo(() => mergePages(query.data), [query.data]);
	const serverTotal = query.data?.pages[0]?.total ?? 0;

	useEffect(() => {
		if (!query.data) return;
		const present = new Set(rawItems.map(bookmarkKey));
		const next = { ...recordsRef.current };
		let changed = false;
		for (const [key, record] of Object.entries(next)) {
			if (record.status === "removed" && !present.has(key)) {
				changed = true;
				delete next[key];
			} else if (record.status === "restoring" && present.has(key)) {
				changed = true;
				delete next[key];
			}
		}
		if (changed) {
			recordsRef.current = next;
			setRecords(next);
		}
	}, [query.data, rawItems]);

	const items = useMemo(() => {
		const hidden = new Set(
			Object.entries(records)
				.filter(([, record]) => record.status !== "restoring")
				.map(([key]) => key),
		);
		const result = rawItems.filter((item) => !hidden.has(bookmarkKey(item)));
		const overlays = Object.values(records)
			.filter(
				(record) =>
					record.status === "restoring" &&
					!rawItems.some(
						(item) => bookmarkKey(item) === bookmarkKey(record.item),
					),
			)
			.sort((a, b) => a.index - b.index);
		for (const record of overlays) {
			result.splice(Math.min(record.index, result.length), 0, record.item);
		}
		return result;
	}, [rawItems, records]);

	const total = useMemo(() => {
		let value = serverTotal;
		for (const record of Object.values(records)) {
			if (
				(record.status === "deleting" || record.status === "removed") &&
				serverTotal >= record.baseTotal
			)
				value--;
			if (record.status === "restoring" && serverTotal < record.baseTotal)
				value++;
		}
		return Math.max(0, value);
	}, [records, serverTotal]);

	const onRemove = useCallback(
		async (key: string) => {
			if (!ownerId || recordsRef.current[key]) return;
			const item = rawItems.find((candidate) => bookmarkKey(candidate) === key);
			const target = item ? dashboardBookmarkTarget(item) : undefined;
			if (!item || !target) return;
			const record: RemovalRecord = {
				item,
				index: rawItems.findIndex(
					(candidate) => bookmarkKey(candidate) === key,
				),
				page:
					query.data?.pages.find((page) =>
						page.items.some((candidate) => bookmarkKey(candidate) === key),
					)?.page ?? 1,
				baseTotal: serverTotal,
				status: "deleting",
			};
			recordsRef.current = { ...recordsRef.current, [key]: record };
			setRecords(recordsRef.current);
			try {
				await runBookmarkWrite(client, ownerId, target, "dashboard", () =>
					removeMyBookmark(target),
				);
				const removed = { ...record, status: "removed" as const };
				recordsRef.current = { ...recordsRef.current, [key]: removed };
				setRecords(recordsRef.current);
				dirtyFromPage.current = Math.min(
					dirtyFromPage.current ?? record.page,
					record.page,
				);
				setNotice({ id: key, message: messages.removed, canUndo: true });
			} catch (error) {
				const next = { ...recordsRef.current };
				delete next[key];
				recordsRef.current = next;
				setRecords(next);
				setNotice({ message: messages.removeError, canUndo: false });
				if (error instanceof UnauthenticatedError) auth.expireSession();
				throw error;
			}
		},
		[auth, client, messages, ownerId, query.data, rawItems, serverTotal],
	);

	const onUndo = useCallback(async () => {
		if (!ownerId || !notice?.id) return;
		const record = recordsRef.current[notice.id];
		if (record?.status !== "removed") return;
		const target = dashboardBookmarkTarget(record.item);
		if (!target) return;
		const restoring = { ...record, status: "restoring" as const };
		recordsRef.current = { ...recordsRef.current, [notice.id]: restoring };
		setRecords(recordsRef.current);
		setNotice(undefined);
		try {
			await runBookmarkWrite(client, ownerId, target, "dashboard", () =>
				saveMyBookmark(target),
			);
			dirtyFromPage.current = 1;
			const next = { ...recordsRef.current };
			delete next[notice.id];
			recordsRef.current = next;
			setRecords(next);
		} catch (error) {
			const failed = { ...record, status: "removed" as const };
			recordsRef.current = { ...recordsRef.current, [notice.id]: failed };
			setRecords(recordsRef.current);
			setNotice({ message: messages.undoError, canUndo: false });
			if (error instanceof UnauthenticatedError) auth.expireSession();
			throw error;
		}
	}, [auth, client, messages.undoError, notice, ownerId]);

	const onLoadMore = useCallback(async () => {
		if (!ownerId || loadingMore.current) return;
		loadingMore.current = true;
		setLoadingMoreState(true);
		setLoadMoreError(false);
		const visit = visitRef.current;
		try {
			await waitForBookmarkWrites(client, ownerId, "dashboard");
			if (visit !== visitRef.current) return;
			const key = options.queryKey;
			const current =
				client.getQueryData<InfiniteData<PaginatedDashboardBookmarks>>(key);
			const fromPage = dirtyFromPage.current;
			if (fromPage !== undefined && current) {
				const pages = [...current.pages];
				for (let index = fromPage - 1; index < pages.length; index++) {
					const page = pages[index];
					if (!page) continue;
					pages[index] = await getMyBookmarks(
						page.page,
						DASHBOARD_TAB_PAGE_SIZE,
						locale,
					);
				}
				if (visit !== visitRef.current) return;
				client.setQueryData<InfiniteData<PaginatedDashboardBookmarks>>(key, {
					...current,
					pages,
				});
				dirtyFromPage.current = undefined;
			}
			const latest =
				client.getQueryData<InfiniteData<PaginatedDashboardBookmarks>>(key);
			const lastPage = latest?.pages.at(-1);
			if (lastPage && lastPage.page * lastPage.pageSize < lastPage.total) {
				await query.fetchNextPage();
			}
		} catch (error) {
			setLoadMoreError(true);
			if (error instanceof UnauthenticatedError) auth.expireSession();
			throw error;
		} finally {
			loadingMore.current = false;
			setLoadingMoreState(false);
		}
	}, [auth, client, locale, options.queryKey, ownerId, query]);

	const latestRemoved = notice?.id ? records[notice.id] : undefined;
	const hasNextPage = !!query.hasNextPage || total > items.length;

	return {
		query,
		items,
		total,
		removedId: notice?.id,
		message: notice?.message,
		undoPending: latestRemoved?.status === "restoring",
		isLoadingMore: query.isFetchingNextPage || loadingMoreState,
		hasNextPage,
		loadMoreError: loadMoreError || !!query.isFetchNextPageError,
		onRemove,
		onUndo,
		onLoadMore,
		isPending: query.isPending && items.length === 0,
		pendingKeys: new Set(
			Object.entries(records)
				.filter(([, record]) => record.status !== "removed")
				.map(([key]) => key),
		),
	};
}
