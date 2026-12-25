import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CatalogSearchState } from "../src/components/search/useCatalogSearch";
import SearchPill from "../src/components/ui/SearchPill";
import type { CatalogSearchItem } from "../src/lib/api";

const navigate = vi.hoisted(() => vi.fn());
const searchState = vi.hoisted(() => ({
	value: "sof",
	setValue: vi.fn(),
	submitNow: vi.fn(),
	items: [] as CatalogSearchItem[],
	isLoading: false,
	error: null as unknown,
	clear: vi.fn(),
}));

vi.mock("@tanstack/react-router", async () => {
	const actual = await vi.importActual<typeof import("@tanstack/react-router")>(
		"@tanstack/react-router",
	);
	return { ...actual, useNavigate: () => navigate };
});

vi.mock("../src/components/search/useCatalogSearch", async () => {
	const actual = await vi.importActual<
		typeof import("../src/components/search/useCatalogSearch")
	>("../src/components/search/useCatalogSearch");
	return { ...actual, useCatalogSearch: () => searchState };
});

const copy = {
	universityResults: "Universities",
	programResults: "Programs",
	loading: "Searching…",
	noResults: "No results found.",
	error: "Search unavailable.",
};

const university: CatalogSearchItem = {
	type: "university",
	id: "00000000-0000-4000-8000-000000000001",
	slug: "ius",
	name: "International University of Sarajevo",
};
const program: CatalogSearchItem = {
	type: "program",
	id: "00000000-0000-4000-8000-000000000002",
	slug: "software-engineering",
	name: "Software Engineering",
	universitySlug: "ius",
	facultySlug: "engineering",
	universityName: "International University of Sarajevo",
};

function renderPill(locale: "bs" | "en" = "bs") {
	return render(
		<SearchPill
			locale={locale}
			search={searchState as CatalogSearchState}
			placeholder="Search"
			clearLabel="Clear search"
			copy={copy}
		/>,
	);
}

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
	searchState.value = "sof";
	searchState.items = [];
	searchState.isLoading = false;
	searchState.error = null;
});

describe("SearchPill suggestions", () => {
	it("renders grouped results and selects with ArrowDown and Enter", async () => {
		searchState.items = [university, program];
		const user = userEvent.setup();
		renderPill();

		expect(screen.getByRole("listbox")).not.toBeNull();
		expect(screen.getByRole("group", { name: "Universities" })).not.toBeNull();
		expect(screen.getByRole("group", { name: "Programs" })).not.toBeNull();

		const input = screen.getByRole("combobox");
		await user.click(input);
		await user.keyboard("{ArrowDown}{Enter}");
		expect(navigate).toHaveBeenCalledWith({
			to: "/{-$locale}/universities/$uni",
			params: { uni: "ius", locale: undefined },
		});
		expect(searchState.clear).toHaveBeenCalledOnce();
	});

	it("selects a program with a pointer and preserves English route params", async () => {
		searchState.items = [program];
		const user = userEvent.setup();
		renderPill("en");

		await user.click(
			screen.getByRole("option", { name: /Software Engineering/ }),
		);
		expect(navigate).toHaveBeenCalledWith({
			to: "/{-$locale}/programs/$uni/$faculty/$program",
			params: {
				locale: "en",
				uni: "ius",
				faculty: "engineering",
				program: "software-engineering",
			},
		});
	});

	it("clears typed text and closes suggestions when clicking outside", () => {
		searchState.items = [university];
		renderPill();

		expect(screen.getByRole("listbox")).not.toBeNull();
		fireEvent.click(document.body);
		expect(searchState.clear).toHaveBeenCalledOnce();
		expect(screen.queryByRole("listbox")).toBeNull();
	});

	it("clears short typed text (< 3 chars) when clicking outside", () => {
		searchState.value = "sa";
		renderPill();

		expect(screen.queryByRole("listbox")).toBeNull();
		fireEvent.click(document.body);
		expect(searchState.clear).toHaveBeenCalledOnce();
	});

	it("keeps focus in the input when clicking the clear button inside the pill", async () => {
		const user = userEvent.setup();
		renderPill();

		const clearButton = screen.getByRole("button", { name: "Clear search" });
		await user.click(clearButton);
		expect(searchState.clear).toHaveBeenCalledOnce();
		expect(document.activeElement).toBe(screen.getByRole("combobox"));
	});

	it("shows loading with previous results and handles empty/error states", () => {
		searchState.items = [university];
		searchState.isLoading = true;
		renderPill();
		expect(screen.getByRole("status").textContent).toContain("Searching…");
		expect(screen.getByText(university.name)).not.toBeNull();

		cleanup();
		searchState.items = [];
		searchState.isLoading = false;
		renderPill();
		expect(screen.getByText("No results found.")).not.toBeNull();

		cleanup();
		searchState.error = new Error("network");
		renderPill();
		expect(screen.getByText("Search unavailable.")).not.toBeNull();
	});

	it("clears text on Escape and then dismisses when already empty", async () => {
		const onDismiss = vi.fn();
		const user = userEvent.setup();
		const rendered = render(
			<SearchPill
				locale="en"
				search={searchState as CatalogSearchState}
				placeholder="Search"
				clearLabel="Clear search"
				copy={copy}
				onDismiss={onDismiss}
			/>,
		);
		const input = screen.getByRole("combobox");
		await user.click(input);
		await user.keyboard("{Escape}");
		expect(searchState.clear).toHaveBeenCalledOnce();
		expect(onDismiss).not.toHaveBeenCalled();

		searchState.value = "";
		rendered.rerender(
			<SearchPill
				locale="en"
				search={searchState as CatalogSearchState}
				placeholder="Search"
				clearLabel="Clear search"
				copy={copy}
				onDismiss={onDismiss}
			/>,
		);
		await user.keyboard("{Escape}");
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it("applies project border styling and clamps hero suggestions below the fixed header", () => {
		searchState.items = [university, program];
		const header = document.createElement("header");
		header.getBoundingClientRect = () =>
			({
				top: 0,
				bottom: 72,
				left: 0,
				right: 1280,
				width: 1280,
				height: 72,
				x: 0,
				y: 0,
				toJSON: () => ({}),
			}) as DOMRect;
		document.body.appendChild(header);

		const originalRect = HTMLElement.prototype.getBoundingClientRect;
		HTMLElement.prototype.getBoundingClientRect = function () {
			if (this.tagName.toLowerCase() === "search") {
				return {
					top: 240,
					bottom: 292,
					left: 0,
					right: 500,
					width: 500,
					height: 52,
					x: 0,
					y: 240,
					toJSON: () => ({}),
				} as DOMRect;
			}
			return originalRect.call(this);
		};

		try {
			renderPill();
			const listbox = screen.getByRole("listbox");
			expect(listbox.className).toContain("rounded-campus");
			expect(listbox.className).toContain("border-sage");
			expect(listbox.className).toContain("bottom-full");
			expect(listbox.className).toContain("max-h-56");
			// 240 (search top) - 72 (header bottom) - 16 (clearance) = 152px
			expect(listbox.style.maxHeight).toBe("152px");

			const options = screen.getAllByRole("option");
			for (const option of options) {
				expect(option.className).toContain("rounded-leaf");
			}
		} finally {
			HTMLElement.prototype.getBoundingClientRect = originalRect;
			header.remove();
		}
	});

	it("places expanded header search suggestions below with project styling", () => {
		searchState.items = [university];
		render(
			<SearchPill
				locale="en"
				search={searchState as CatalogSearchState}
				placeholder="Search"
				clearLabel="Clear search"
				copy={copy}
				expanded={true}
			/>,
		);
		const listbox = screen.getByRole("listbox");
		expect(listbox.className).toContain("rounded-campus");
		expect(listbox.className).toContain("border-sage");
		expect(listbox.className).toContain("top-full");
		expect(listbox.style.maxHeight).toBe("");
	});
});
