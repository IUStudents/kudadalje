import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
});

describe("HeaderSearch", () => {
	it("hides suggestions on an outside click and restores them in the input", async () => {
		vi.stubGlobal(
			"ResizeObserver",
			class {
				observe() {}
				disconnect() {}
			},
		);
		const user = userEvent.setup();
		render(<HeaderSearch common={common} locale="en" />);
		const trigger = screen.getByRole("button", { name: "Search" });
		await user.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getByRole("listbox")).not.toBeNull();

		fireEvent.click(document.body);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		expect(screen.queryByRole("listbox")).toBeNull();

		await user.click(screen.getByRole("combobox"));
		expect(screen.getByRole("listbox")).not.toBeNull();
	});
});
