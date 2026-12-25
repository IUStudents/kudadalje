import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeaderSearch from "../src/components/header/HeaderSearch";

const searchState = vi.hoisted(() => ({
	value: "sof",
	setValue: vi.fn(),
	submitNow: vi.fn(),
	items: [],
	isLoading: false,
	error: null,
	clear: vi.fn(),
}));

vi.mock("@tanstack/react-router", async () => {
	const actual = await vi.importActual<typeof import("@tanstack/react-router")>(
		"@tanstack/react-router",
	);
	return {
		...actual,
		useRouter: () => ({ subscribe: () => () => {} }),
		useNavigate: () => vi.fn(),
	};
});

vi.mock("../src/components/search/useCatalogSearch", async () => {
	const actual = await vi.importActual<
		typeof import("../src/components/search/useCatalogSearch")
	>("../src/components/search/useCatalogSearch");
	return { ...actual, useCatalogSearch: () => searchState };
});

vi.mock("../src/components/ui/Icon", () => ({
	Icon: () => <span aria-hidden="true" />,
}));

vi.mock("../src/components/ui/IconButton", () => ({
	default: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
		<button {...props} />
	),
}));

const common = {
	searchPlaceholder: "Search",
	clearSearch: "Clear search",
	catalogSearch: {
		universityResults: "Universities",
		programResults: "Programs",
		loading: "Searching…",
		noResults: "No results found.",
		error: "Search unavailable.",
	},
	header: { search: "Search" },
} as never;

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
	searchState.value = "sof";
	searchState.items = [];
});

function stubResizeObserver() {
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			disconnect() {}
		},
	);
}

describe("HeaderSearch", () => {
	it("closes the pill, deletes text, and hides suggestions on an outside click", async () => {
		stubResizeObserver();
		const user = userEvent.setup();
		render(<HeaderSearch common={common} locale="en" />);
		const trigger = screen.getByRole("button", { name: "Search" });
		await user.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getByRole("listbox")).not.toBeNull();

		fireEvent.click(document.body);
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
		expect(searchState.clear).toHaveBeenCalled();
		expect(screen.queryByRole("listbox")).toBeNull();
	});

	it("closes an empty opened header search pill when clicking outside", async () => {
		stubResizeObserver();
		searchState.value = "";
		const user = userEvent.setup();
		render(<HeaderSearch common={common} locale="en" />);
		const trigger = screen.getByRole("button", { name: "Search" });
		await user.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");

		fireEvent.click(document.body);
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
	});

	it("keeps the header search pill open when clicking its internal clear button", async () => {
		stubResizeObserver();
		const user = userEvent.setup();
		render(<HeaderSearch common={common} locale="en" />);
		const trigger = screen.getByRole("button", { name: "Search" });
		await user.click(trigger);

		const clearButton = screen.getByRole("button", { name: "Clear search" });
		await user.click(clearButton);
		expect(searchState.clear).toHaveBeenCalledOnce();
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		expect(document.activeElement).toBe(screen.getByRole("combobox"));
	});

	it("closes and clears when focus moves outside without stealing focus back", async () => {
		stubResizeObserver();
		const user = userEvent.setup();
		render(
			<div>
				<HeaderSearch common={common} locale="en" />
				<button type="button">Outside target</button>
			</div>,
		);
		const trigger = screen.getByRole("button", { name: "Search" });
		const outside = screen.getByRole("button", { name: "Outside target" });
		await user.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");

		act(() => {
			outside.focus();
		});
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
		expect(searchState.clear).toHaveBeenCalled();
		expect(document.activeElement).toBe(outside);
	});
});
