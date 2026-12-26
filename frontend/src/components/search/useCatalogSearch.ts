import { useCallback, useEffect, useRef, useState } from "react";
import {
	type CatalogSearchItem,
	type CatalogSearchLocale,
	searchCatalog,
} from "../../lib/api";

const SEARCH_DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 3;
const DEFAULT_LIMIT = 10;

export type CatalogSearchState = {
	value: string;
	setValue: (value: string) => void;
	items: CatalogSearchItem[];
	isLoading: boolean;
	error: unknown;
	submitNow: () => void;
	clear: () => void;
};

function normalizeQuery(value: string) {
	return value.trim().replace(/\s+/g, " ");
}

function isAbortError(error: unknown): boolean {
	return (
		typeof error === "object" &&
		error !== null &&
		"name" in error &&
		(error as { name?: unknown }).name === "AbortError"
	);
}

export function useCatalogSearch(
	locale: CatalogSearchLocale,
	limit = DEFAULT_LIMIT,
): CatalogSearchState {
	const [value, setValue] = useState("");
	const [items, setItems] = useState<CatalogSearchItem[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<unknown>(null);
	const valueRef = useRef(value);
	const localeRef = useRef(locale);
	const timerRef = useRef<number | null>(null);
	const controllerRef = useRef<AbortController | null>(null);
	const requestIdRef = useRef(0);
	const mountedRef = useRef(true);
	const skipDebounceRef = useRef<string | null>(null);

	valueRef.current = value;
	localeRef.current = locale;

	const cancelActiveRequest = useCallback(() => {
		requestIdRef.current += 1;
		controllerRef.current?.abort();
		controllerRef.current = null;
	}, []);

	const issueRequest = useCallback(
		(query: string, requestLocale: CatalogSearchLocale) => {
			cancelActiveRequest();
			const requestId = requestIdRef.current;
			const controller = new AbortController();
			controllerRef.current = controller;
			setIsLoading(true);
			setError(null);

			void searchCatalog(query, requestLocale, limit, controller.signal)
				.then((response) => {
					if (
						!mountedRef.current ||
						requestId !== requestIdRef.current ||
						requestLocale !== localeRef.current
					)
						return;
					setItems(response.items);
				})
				.catch((requestError: unknown) => {
					if (
						!mountedRef.current ||
						requestId !== requestIdRef.current ||
						requestLocale !== localeRef.current ||
						isAbortError(requestError)
					)
						return;
					setError(requestError);
				})
				.finally(() => {
					if (
						mountedRef.current &&
						requestId === requestIdRef.current &&
						requestLocale === localeRef.current
					)
						setIsLoading(false);
				});
		},
		[cancelActiveRequest, limit],
	);

	const clear = useCallback(() => {
		if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		timerRef.current = null;
		cancelActiveRequest();
		skipDebounceRef.current = null;
		setValue("");
		setItems([]);
		setIsLoading(false);
		setError(null);
	}, [cancelActiveRequest]);

	const submitNow = useCallback(() => {
		if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		timerRef.current = null;
		const query = normalizeQuery(valueRef.current);
		if (query.length < MIN_QUERY_LENGTH) {
			clear();
			return;
		}
		skipDebounceRef.current = `${localeRef.current}:${query}`;
		issueRequest(query, localeRef.current);
	}, [clear, issueRequest]);

	useEffect(() => {
		const query = normalizeQuery(value);
		const requestKey = `${locale}:${query}`;
		if (skipDebounceRef.current === requestKey) {
			skipDebounceRef.current = null;
			return;
		}
		skipDebounceRef.current = null;
		if (timerRef.current !== null) window.clearTimeout(timerRef.current);
		timerRef.current = null;
		cancelActiveRequest();
		if (query.length < MIN_QUERY_LENGTH) {
			setItems([]);
			setIsLoading(false);
			setError(null);
			return;
		}

		timerRef.current = window.setTimeout(() => {
			timerRef.current = null;
			issueRequest(query, locale);
		}, SEARCH_DEBOUNCE_MS);
		return () => {
			if (timerRef.current !== null) window.clearTimeout(timerRef.current);
			timerRef.current = null;
		};
	}, [cancelActiveRequest, issueRequest, locale, value]);

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			if (timerRef.current !== null) window.clearTimeout(timerRef.current);
			controllerRef.current?.abort();
		};
	}, []);

	return {
		value,
		setValue,
		items,
		isLoading,
		error,
		submitNow,
		clear,
	};
}

export { MIN_QUERY_LENGTH, normalizeQuery, SEARCH_DEBOUNCE_MS };
