import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import bsCommon from "../content/locale/bs/common.json";
import bsProfile from "../content/locale/bs/profile.json";
import enCommon from "../content/locale/en/common.json";
import enProfile from "../content/locale/en/profile.json";
import Header from "../src/components/header/Header";
import MenuButton from "../src/components/header/MenuButton";
import type { AuthUser } from "../src/lib/api";

const state = vi.hoisted(() => ({
	locale: "bs" as "bs" | "en",
	user: null as AuthUser | null,
	status: "guest" as "loading" | "guest" | "authenticated" | "error",
	logout: vi.fn(),
	refreshSession: vi.fn(),
}));

const member: AuthUser = {
	id: "u1",
	username: "member",
	firstName: "First",
	lastName: "Member",
	email: "member@example.org",
	role: "student",
	locale: "bs",
	avatarUrl: null,
};

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({
		useLoaderData: () => ({
			locale: state.locale,
			t: { common: state.locale === "en" ? enCommon : bsCommon },
		}),
	}),
	useRouter: () => ({ subscribe: () => () => {} }),
	useNavigate: () => vi.fn(),
	useLocation: () => "/",
	useHydrated: () => true,
	Link: ({
		to,
		children,
		params: _params,
		search: _search,
		hash: _hash,
		state: _state,
		resetScroll: _resetScroll,
		hashScrollIntoView: _hashScrollIntoView,
		...props
	}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
		to: string;
		params?: unknown;
		search?: unknown;
		hash?: unknown;
		state?: unknown;
		resetScroll?: unknown;
		hashScrollIntoView?: unknown;
	}) => (
		<a href={to} {...props}>
			{children}
		</a>
	),
}));

vi.mock("../src/lib/auth", () => ({
	useAuth: () => ({
		user: state.user,
		status: state.status,
		verified: true,
		isAuthenticated: Boolean(state.user),
		logout: state.logout,
		loggingOut: false,
		logoutError: null,
		refreshSession: state.refreshSession,
	}),
}));

vi.mock("../src/lib/theme", () => ({
	useTheme: () => ["light", vi.fn()] as const,
}));

vi.mock("../src/lib/locale.ts", () => ({
	getTranslations: async (locale: "bs" | "en") => ({
		profile: locale === "en" ? enProfile : bsProfile,
	}),
}));

vi.mock("../src/components/ui/Icon", () => ({
	Icon: ({ name }: { name: string }) => <span data-icon={name} />,
}));

vi.mock("../src/components/header/Logo", () => ({
	default: () => <a href="/">KudaDalje</a>,
}));

vi.mock("../src/components/header/HeaderSearch", () => ({
	default: () => null,
}));

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
	state.locale = "bs";
	state.user = null;
	state.status = "guest";
});

describe("Header guest auth button stability", () => {
	it("renders fixed-width Login and Signup buttons in both Bosnian and English", () => {
		for (const [locale, common] of [
			["bs", bsCommon],
			["en", enCommon],
		] as const) {
			state.locale = locale;
			state.user = null;
			state.status = "guest";

			render(<Header showSearch={false} />);
			const login = screen.getByRole("link", { name: common.header.login });
			const signup = screen.getByRole("link", { name: common.header.signup });
			expect(login.className).toContain("w-22");
			expect(login.className).toContain("whitespace-nowrap");
			expect(signup.className).toContain("w-31");
			expect(signup.className).toContain("whitespace-nowrap");
			cleanup();
		}
	});
});

describe("MenuButton mobile dropdown", () => {
	it("renders AccountMenu-styled dropdown for guests and closes on Escape or outside pointerdown", async () => {
		state.locale = "en";
		const user = userEvent.setup();
		render(<MenuButton locale="en" showAuth={true} />);

		const trigger = screen.getByRole("button", { name: enCommon.header.menu });
		expect(trigger.getAttribute("aria-expanded")).toBe("false");

		await user.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");

		const panelId = trigger.getAttribute("aria-controls");
		const panel = panelId ? document.getElementById(panelId) : null;
		expect(panel).not.toBeNull();
		expect(panel?.hidden).toBe(false);
		expect(panel?.className).toContain("rounded-campus");
		expect(panel?.className).toContain("border-sage");
		expect(panel?.className).toContain("right-0");

		const links = Array.from(panel?.querySelectorAll("a") ?? []).map((link) =>
			link.textContent?.trim(),
		);
		expect(links).toEqual([
			enCommon.mobileNavigation.destinations.about,
			enCommon.mobileNavigation.destinations.universities,
			enCommon.mobileNavigation.destinations.compare,
			enCommon.mobileNavigation.destinations.contact,
			enCommon.mobileNavigation.destinations.quiz,
			enCommon.mobileNavigation.destinations.login,
			enCommon.mobileNavigation.destinations.signup,
		]);

		await user.keyboard("{Escape}");
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
		expect(document.activeElement).toBe(trigger);

		await user.click(trigger);
		expect(panel?.hidden).toBe(false);
		fireEvent.pointerDown(document.body);
		expect(panel?.hidden).toBe(true);
	});

	it("omits Login and Register when showAuth is false", async () => {
		state.locale = "en";
		const user = userEvent.setup();
		render(<MenuButton locale="en" showAuth={false} />);

		const trigger = screen.getByRole("button", { name: enCommon.header.menu });
		await user.click(trigger);
		const panelId = trigger.getAttribute("aria-controls");
		const panel = panelId ? document.getElementById(panelId) : null;
		const links = Array.from(panel?.querySelectorAll("a") ?? []).map((link) =>
			link.textContent?.trim(),
		);
		expect(links).toEqual([
			enCommon.mobileNavigation.destinations.about,
			enCommon.mobileNavigation.destinations.universities,
			enCommon.mobileNavigation.destinations.compare,
			enCommon.mobileNavigation.destinations.contact,
			enCommon.mobileNavigation.destinations.quiz,
		]);
	});
});

describe("Signed-in Header and AccountMenu mobile navigation", () => {
	it("hides MenuButton and orders AccountMenu items as My profile, Settings, mobile nav, Log out", async () => {
		state.locale = "en";
		state.user = member;
		state.status = "authenticated";
		const user = userEvent.setup();

		render(<Header showSearch={false} />);

		expect(
			screen.queryByRole("button", { name: enCommon.header.menu }),
		).toBeNull();

		const accountTrigger = await screen.findByRole("button", {
			name: new RegExp(`^${enCommon.header.account}, First Member`),
		});
		await user.click(accountTrigger);

		const panelId = accountTrigger.getAttribute("aria-controls");
		const panel = panelId ? document.getElementById(panelId) : null;
		expect(panel).not.toBeNull();
		expect(panel?.hidden).toBe(false);
		expect(panel?.className).toContain("right-0");
		expect(panel?.className).not.toContain("-right-13");

		const mobileNav = panel?.querySelector("nav");
		expect(mobileNav?.className).toContain("lg:hidden");

		const interactiveItems = Array.from(
			panel?.querySelectorAll("a, button") ?? [],
		).map((element) => element.textContent?.trim());
		expect(interactiveItems).toEqual([
			enProfile.mine,
			enProfile.settings,
			enCommon.mobileNavigation.destinations.about,
			enCommon.mobileNavigation.destinations.universities,
			enCommon.mobileNavigation.destinations.compare,
			enCommon.mobileNavigation.destinations.contact,
			enCommon.mobileNavigation.destinations.quiz,
			enProfile.logOut,
		]);
	});
});
