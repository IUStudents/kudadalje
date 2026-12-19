import { useRouter } from "@tanstack/react-router";

type RouterHistoryState = { __TSR_index?: number } | null;

function readIndex(locationState: unknown): number {
	return (locationState as RouterHistoryState)?.__TSR_index ?? 0;
}

/**
 * History index of the entry the app was loaded on.
 *
 * Captured from `src/router.tsx` module scope, before any code-split route
 * chunk is evaluated — a lazy module would otherwise capture the
 * post-navigation index. The value is read from the browser history, not from
 * `router.state`: at module scope the router's stores are not initialized yet,
 * and `router.state` throws during SSR.
 */
let initialIndex: number | null = null;

/**
 * Records the load-time history index. Must run on the client, in the router
 * entry, before any route module is imported.
 */
export function captureInitialIndex(): void {
	if (initialIndex !== null) return;
	if (typeof window === "undefined") return;
	initialIndex = readIndex(window.history.state);
}

/**
 * Component-friendly form: `true` on the initial page load, `false` after the
 * router pushes its first client-side entry. Safe during SSR (returns `true`).
 */
export function useIsInitialPageLoad(): boolean {
	const router = useRouter();
	const current = readIndex(router.state.location.state);
	if (initialIndex === null) return true;
	return current === initialIndex;
}

// Only populated by client-side card clicks. Keep separate visits to one URL distinct.
const programLinks = new Map<string, string>();
type ProgramLocation = { state: { __TSR_key?: string }; hash: string };

export function rememberProgramLink(
	location: ProgramLocation,
	programId: string,
) {
	const key = location.state.__TSR_key;
	if (key) programLinks.set(key, `program-${programId}`);
}

export function programReturnTarget({ state, hash }: ProgramLocation) {
	const remembered = state.__TSR_key && programLinks.get(state.__TSR_key);
	return remembered || (hash.startsWith("program-") ? hash : undefined);
}
