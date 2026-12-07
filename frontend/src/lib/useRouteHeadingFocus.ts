import { useEffect, useRef } from "react";
import { useIsInitialPageLoad } from "./navigationHistory";

/**
 * Focuses a page heading after a client-side route change so screen readers
 * announce the new page. Skipped on the initial load, where nothing has been
 * navigated to yet and the focus ring would appear unprompted.
 */
export default function useRouteHeadingFocus<
	T extends HTMLElement = HTMLHeadingElement,
>() {
	const heading = useRef<T>(null);
	const isInitialPageLoad = useIsInitialPageLoad();

	useEffect(() => {
		if (isInitialPageLoad) return;
		heading.current?.focus({ preventScroll: true });
	}, [isInitialPageLoad]);

	return heading;
}
