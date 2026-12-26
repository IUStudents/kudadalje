import type { QueryClient } from "@tanstack/react-query";
import { type ApiError, requestJson } from "./api";
import {
	assertBookmarkSlug,
	assertBookmarkTarget,
	type BookmarkKeysResponse,
	type BookmarkTarget,
	bookmarkTargetKey,
	decodeBookmarkKeys,
	decodeBookmarkWriteResponse,
} from "./bookmarkTarget";

type PendingWrite = {
	ownerId: string;
	scope?: string;
	promise: Promise<unknown>;
	state: { pending: boolean; error: unknown };
};

const pendingByClient = new WeakMap<QueryClient, Map<string, PendingWrite>>();
const listenersByClient = new WeakMap<QueryClient, Set<() => void>>();

function pendingMap(client: QueryClient) {
	let map = pendingByClient.get(client);
	if (!map) {
		map = new Map();
		pendingByClient.set(client, map);
	}
	return map;
}

function notify(client: QueryClient) {
	for (const listener of listenersByClient.get(client) ?? []) listener();
}

export function subscribeBookmarkWrites(
	client: QueryClient,
	listener: () => void,
): () => void {
	let listeners = listenersByClient.get(client);
	if (!listeners) {
		listeners = new Set();
		listenersByClient.set(client, listeners);
	}
	listeners.add(listener);
	return () => listeners?.delete(listener);
}

export function bookmarkWriteState(
	client: QueryClient,
	ownerId: string,
	target: BookmarkTarget,
) {
	const entry = pendingMap(client).get(
		`${ownerId}:${bookmarkTargetKey(target)}`,
	);
	return entry?.state ?? emptyWriteState;
}

export function pendingBookmarkKeys(
	client: QueryClient,
	ownerId: string,
): string {
	const prefix = `${ownerId}:`;
	const keys: string[] = [];
	for (const [key, entry] of pendingMap(client)) {
		if (entry.ownerId === ownerId && entry.state.pending)
			keys.push(key.slice(prefix.length));
	}
	return keys.sort().join("|");
}

const emptyWriteState = { pending: false, error: null } as const;

export function runBookmarkWrite<T>(
	client: QueryClient,
	ownerId: string,
	target: BookmarkTarget,
	scope: string | undefined,
	operation: () => Promise<T>,
): Promise<T> {
	assertBookmarkTarget(target);
	const key = `${ownerId}:${bookmarkTargetKey(target)}`;
	const map = pendingMap(client);
	const existing = map.get(key);
	if (existing && !existing.state.error) return existing.promise as Promise<T>;

	const entry = {
		ownerId,
		scope,
		promise: Promise.resolve() as Promise<T>,
		state: { pending: true, error: null as unknown },
	};
	entry.promise = (async () => {
		try {
			return await operation();
		} catch (error) {
			entry.state = { pending: false, error };
			map.set(key, entry);
			notify(client);
			throw error;
		} finally {
			const current = map.get(key);
			if (current?.promise === entry.promise && !current.state.error)
				map.delete(key);
			notify(client);
		}
	})();
	map.set(key, entry);
	notify(client);
	return entry.promise;
}

export async function waitForBookmarkWrites(
	client: QueryClient,
	ownerId: string,
	scope?: string,
): Promise<void> {
	const writes = Array.from(pendingMap(client).values())
		.filter(
			(entry) =>
				entry.ownerId === ownerId &&
				(scope === undefined ||
					entry.scope === undefined ||
					entry.scope === scope) &&
				!entry.state.error,
		)
		.map((entry) => entry.promise.catch(() => undefined));
	await Promise.all(writes);
}

function checkedError(error: unknown): never {
	throw error as ApiError;
}

export async function getMyBookmarkKeys(
	universitySlug: string,
	signal?: AbortSignal,
): Promise<BookmarkKeysResponse> {
	assertBookmarkSlug(universitySlug);
	const params = new URLSearchParams({ universitySlug });
	const value: unknown = await requestJson(
		`/api/users/me/bookmarks/keys?${params.toString()}`,
		{ signal },
	);
	try {
		return decodeBookmarkKeys(value, universitySlug);
	} catch (error) {
		return checkedError(error);
	}
}

export async function saveMyBookmark(
	target: BookmarkTarget,
): Promise<BookmarkTarget & { saved: true }> {
	assertBookmarkTarget(target);
	const value: unknown = await requestJson("/api/users/me/bookmarks", {
		method: "POST",
		body: JSON.stringify({ type: target.type, id: target.id }),
	});
	try {
		return decodeBookmarkWriteResponse(
			value,
			target,
			true,
		) as BookmarkTarget & {
			saved: true;
		};
	} catch (error) {
		return checkedError(error);
	}
}

export async function removeMyBookmark(
	target: BookmarkTarget,
): Promise<BookmarkTarget & { saved: false }> {
	assertBookmarkTarget(target);
	const params = new URLSearchParams({ type: target.type, id: target.id });
	const value: unknown = await requestJson(
		`/api/users/me/bookmarks?${params.toString()}`,
		{ method: "DELETE" },
	);
	try {
		return decodeBookmarkWriteResponse(
			value,
			target,
			false,
		) as BookmarkTarget & {
			saved: false;
		};
	} catch (error) {
		return checkedError(error);
	}
}
