type RouterHistoryState = { __TSR_index?: number } | null;

const currentIndex = () =>
	(window.history.state as RouterHistoryState)?.__TSR_index ?? 0;

/**
 * History index of the entry this document was loaded on. Must be imported by
 * the app entry: route chunks are code-split and evaluated only after a
 * navigation, so a lazy module would capture the post-navigation index.
 */
const initialIndex = currentIndex();

/** True until the router pushes the first client-side navigation entry. */
export function isInitialPageLoad() {
	return currentIndex() === initialIndex;
}
