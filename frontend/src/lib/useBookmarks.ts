import {
	type QueryClient,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useSyncExternalStore,
} from "react";
import { UnauthenticatedError } from "./api";
import { useAuth } from "./auth";
import {
	bookmarkWriteState,
	getMyBookmarkKeys,
	removeMyBookmark,
	runBookmarkWrite,
	saveMyBookmark,
	subscribeBookmarkWrites,
	waitForBookmarkWrites,
} from "./bookmarks";
import {
	type BookmarkKeysResponse,
	type BookmarkLocator,
	type BookmarkResolution,
	type BookmarkTarget,
	bookmarkLocatorKey,
	bookmarkQueryKey,
	resolveBookmark,
	updateBookmarkKeys,
} from "./bookmarkTarget";

type VisitStatus =
	| "checking"
	| "guest"
	| "loading"
	| "failed"
	| "unavailable"
	| "ready"
	| "pending";

export interface UseBookmarksResult {
	status: VisitStatus;
	resolution: BookmarkResolution;
	target: BookmarkTarget | null;
	saved: boolean;
	error: unknown;
	setSaved: (saved: boolean) => Promise<void>;
}

const mountedVisits = new WeakMap<
	QueryClient,
	Map<string, { mounts: number }>
>();

function visitMounts(client: QueryClient) {
	let visits = mountedVisits.get(client);
	if (!visits) {
		visits = new Map();
		mountedVisits.set(client, visits);
	}
	return visits;
}

function retainVisit(client: QueryClient, key: string) {
	const visits = visitMounts(client);
	const visit = visits.get(key) ?? { mounts: 0 };
	visit.mounts++;
	visits.set(key, visit);
	return () => {
		const current = visits.get(key);
		if (!current) return;
		current.mounts--;
		if (current.mounts > 0) return;
		visits.delete(key);
		client.removeQueries({ queryKey: JSON.parse(key) as readonly unknown[] });
	};
}

const emptyPending = { pending: false, error: null } as const;

function pendingSnapshot(
	client: QueryClient,
	ownerId: string,
	target: BookmarkTarget | null,
) {
	if (!target) return emptyPending;
	return bookmarkWriteState(client, ownerId, target);
}

export function useBookmarks(
	locator: BookmarkLocator | null,
): UseBookmarksResult {
	const auth = useAuth();
	const client = useQueryClient();
	const ownerId = auth.isAuthenticated && auth.user ? auth.user.id : undefined;
	const previousOwner = useRef<string | undefined>(undefined);
	useEffect(() => {
		if (previousOwner.current && previousOwner.current !== ownerId) {
			client.removeQueries({
				queryKey: ["bookmarks", "keys", previousOwner.current],
			});
		}
		previousOwner.current = ownerId;
	}, [client, ownerId]);
	const locatorKey = locator ? bookmarkLocatorKey(locator) : null;
	const queryKey = useMemo(
		() =>
			ownerId && locatorKey
				? (["bookmarks", "keys", ownerId, locatorKey] as const)
				: ["bookmarks", "disabled"],
		[locatorKey, ownerId],
	);
	const active =
		!!ownerId && !!locator && auth.verified && auth.isAuthenticated;

	useEffect(() => {
		if (!active) return undefined;
		return retainVisit(client, JSON.stringify(queryKey));
	}, [active, client, queryKey]);

	const query = useQuery({
		queryKey,
		queryFn: async ({ signal }) => {
			if (!ownerId || !locator) throw new Error("Bookmark query is disabled");
			await waitForBookmarkWrites(client, ownerId, locator.universitySlug);
			return getMyBookmarkKeys(locator.universitySlug, signal);
		},
		enabled: active,
		retry: false,
		staleTime: Number.POSITIVE_INFINITY,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		refetchInterval: false,
	});

	const resolution = useMemo<BookmarkResolution>(() => {
		if (!locator || !query.data) return { status: "unavailable" };
		return resolveBookmark(locator, query.data);
	}, [locator, query.data]);
	const target = resolution.status === "ready" ? resolution.target : null;
	const pending = useSyncExternalStore(
		useCallback(
			(listener) => subscribeBookmarkWrites(client, listener),
			[client],
		),
		useCallback(
			() =>
				ownerId && target
					? pendingSnapshot(client, ownerId, target)
					: emptyPending,
			[client, ownerId, target],
		),
		() => null,
	);

	const setSaved = useCallback(
		async (desired: boolean) => {
			if (!ownerId || !locator || resolution.status !== "ready") return;
			const previous = resolution.saved;
			if (previous === desired) return;
			const statusKey = bookmarkQueryKey(ownerId, locator);
			client.setQueryData<BookmarkKeysResponse>(statusKey, (current) =>
				current
					? updateBookmarkKeys(current, resolution.target, desired)
					: current,
			);
			try {
				await runBookmarkWrite<BookmarkTarget & { saved: boolean }>(
					client,
					ownerId,
					resolution.target,
					locator.universitySlug,
					desired
						? () => saveMyBookmark(resolution.target)
						: () => removeMyBookmark(resolution.target),
				);
			} catch (error) {
				client.setQueryData<BookmarkKeysResponse>(statusKey, (current) =>
					current
						? updateBookmarkKeys(current, resolution.target, previous)
						: current,
				);
				if (error instanceof UnauthenticatedError) auth.expireSession();
				throw error;
			}
		},
		[auth, client, locator, ownerId, resolution],
	);

	let status: VisitStatus;
	if (auth.status === "error") status = "failed";
	else if (!auth.verified || auth.status === "loading") status = "checking";
	else if (!auth.isAuthenticated) status = "guest";
	else if (query.isLoading) status = "loading";
	else if (query.isError) status = "failed";
	else if (resolution.status === "unavailable") status = "unavailable";
	else if (pending?.pending) status = "pending";
	else status = "ready";

	return {
		status,
		resolution,
		target,
		saved: resolution.status === "ready" ? resolution.saved : false,
		error: pending?.error ?? query.error ?? null,
		setSaved,
	};
}
