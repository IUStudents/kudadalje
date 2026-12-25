import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CatalogSearchResponse } from "../src/lib/api";

const searchCatalog = vi.hoisted(() => vi.fn());

vi.mock("../src/lib/api", async () => {
	const actual =
		await vi.importActual<typeof import("../src/lib/api")>("../src/lib/api");
	return { ...actual, searchCatalog };
});

import {
	SEARCH_DEBOUNCE_MS,
	useCatalogSearch,
} from "../src/components/search/useCatalogSearch";

const response = (
	query: string,
	locale: "bs" | "en",
	name: string,
): CatalogSearchResponse => ({
	query,
	locale,
	items: [
		{
			type: "university",
			id: "00000000-0000-4000-8000-000000000001",
			slug: "ius",
			name,
		},
	],
});

async function flushPromises() {
	await act(async () => {
		await Promise.resolve();
		await Promise.resolve();
	});
}

beforeEach(() => {
	vi.useFakeTimers();
	searchCatalog.mockReset();
});

afterEach(() => {
	vi.useRealTimers();
	cleanup();
});

describe("useCatalogSearch", () => {
	it("debounces normalized valid input and skips short input", async () => {
		searchCatalog.mockResolvedValue(response("soft eng", "bs", "IUS"));
		const { result } = renderHook(() => useCatalogSearch("bs"));

		act(() => result.current.setValue("  soft   eng  "));
		act(() => vi.advanceTimersByTime(299));
		expect(searchCatalog).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(1));
		await flushPromises();
		expect(searchCatalog).toHaveBeenCalledOnce();
		expect(searchCatalog).toHaveBeenCalledWith(
			"soft eng",
			"bs",
			10,
			expect.any(AbortSignal),
		);

		act(() => result.current.setValue("ab"));
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		expect(searchCatalog).toHaveBeenCalledOnce();
	});

	it("submits immediately and keeps previous items while loading", async () => {
		searchCatalog
			.mockResolvedValueOnce(response("old", "bs", "Old name"))
			.mockImplementationOnce(() => new Promise(() => undefined));
		const { result } = renderHook(() => useCatalogSearch("bs"));

		act(() => result.current.setValue("old"));
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		await flushPromises();
		expect(result.current.items[0]?.name).toBe("Old name");

		act(() => result.current.setValue("new"));
		act(() => result.current.submitNow());
		expect(result.current.isLoading).toBe(true);
		expect(result.current.items[0]?.name).toBe("Old name");
		expect(searchCatalog).toHaveBeenCalledTimes(2);
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		expect(searchCatalog).toHaveBeenCalledTimes(2);
	});

	it("aborts previous work and ignores stale responses", async () => {
		const requests: Array<{
			query: string;
			signal: AbortSignal;
			resolve: (value: CatalogSearchResponse) => void;
		}> = [];
		searchCatalog.mockImplementation(
			(
				query: string,
				_locale: "bs" | "en",
				_limit: number,
				signal: AbortSignal,
			) =>
				new Promise<CatalogSearchResponse>((resolve) => {
					requests.push({ query, signal, resolve });
				}),
		);
		const { result } = renderHook(() => useCatalogSearch("bs"));

		act(() => result.current.setValue("first"));
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		act(() => result.current.setValue("second"));
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		expect(requests).toHaveLength(2);
		expect(requests[0]?.signal.aborted).toBe(true);

		await act(async () => {
			requests[0]?.resolve(response("first", "bs", "stale"));
			await Promise.resolve();
		});
		expect(result.current.items).toEqual([]);
		await act(async () => {
			requests[1]?.resolve(response("second", "bs", "current"));
			await Promise.resolve();
		});
		expect(result.current.items[0]?.name).toBe("current");
	});

	it("reissues with the new route locale and ignores the old locale", async () => {
		const requests: Array<{
			locale: "bs" | "en";
			resolve: (value: CatalogSearchResponse) => void;
		}> = [];
		searchCatalog.mockImplementation(
			(
				_query: string,
				locale: "bs" | "en",
				_limit: number,
				_signal: AbortSignal,
			) =>
				new Promise<CatalogSearchResponse>((resolve) => {
					requests.push({ locale, resolve });
				}),
		);
		const { result, rerender } = renderHook(
			({ locale }: { locale: "bs" | "en" }) => useCatalogSearch(locale),
			{ initialProps: { locale: "bs" } },
		);

		act(() => result.current.setValue("sar"));
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		rerender({ locale: "en" });
		act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
		expect(requests.map((request) => request.locale)).toEqual(["bs", "en"]);

		await act(async () => {
			requests[0]?.resolve(response("sar", "bs", "bosnian"));
			requests[1]?.resolve(response("sar", "en", "english"));
			await Promise.resolve();
		});
		expect(result.current.items[0]?.name).toBe("english");
	});
});
