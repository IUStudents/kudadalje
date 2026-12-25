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

	it("hides suggestions outside the search and restores them on input click", async () => {
		searchState.items = [university];
		const user = userEvent.setup();
		renderPill();

		expect(screen.getByRole("listbox")).not.toBeNull();
		fireEvent.click(document.body);
		expect(screen.queryByRole("listbox")).toBeNull();

		await user.click(screen.getByRole("combobox"));
		expect(screen.getByRole("listbox")).not.toBeNull();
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
});
