import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import VerificationPage from "../src/components/auth/VerificationPage";
import { ApiError } from "../src/lib/api";
import type { Locale, Translations } from "../src/lib/locale";

const verifyEmail = vi.hoisted(() => vi.fn());
const resendVerification = vi.hoisted(() => vi.fn());

vi.mock("../src/lib/api", async () => {
	const actual =
		await vi.importActual<typeof import("../src/lib/api")>("../src/lib/api");
	return { ...actual, verifyEmail, resendVerification };
});
vi.mock("../src/layouts/BaseLayout", () => ({
	default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("../src/components/header/Header", () => ({ default: () => null }));
vi.mock("../src/components/footer/Footer", () => ({ default: () => null }));
vi.mock("../src/components/ui/Container", () => ({
	default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("../src/lib/useRouteHeadingFocus", () => ({
	default: () => ({ current: null }),
}));

const copy = {
	title: "Verify your email",
	loading: "Verifying…",
	success: "Your email has been verified.",
	invalid: "This verification link is invalid or expired.",
	serviceError: "We could not verify your email right now.",
	noToken: "Open the link from your email or request a new one.",
	login: "Go to login",
	retry: "Try again",
	emailLabel: "Email address",
	resend: "Resend verification email",
	resendPending: "Sending…",
	resendAccepted:
		"If the address is eligible, a verification email will arrive shortly.",
} as Translations<"auth">["auth"]["verification"];
const translations = { auth: { verification: copy } } as Translations<"auth">;

function renderPage(locale: Locale) {
	return render(<VerificationPage locale={locale} t={translations} />);
}

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
	window.history.replaceState({}, "", "/signup/verification");
});

describe("verification page", () => {
	it("removes the token from the URL and submits it once", async () => {
		window.history.replaceState({}, "", "/signup/verification?token=abc");
		verifyEmail.mockResolvedValue({ verified: true });

		renderPage("bs");

		await waitFor(() => expect(verifyEmail).toHaveBeenCalledOnce());
		expect(verifyEmail).toHaveBeenCalledWith("abc");
		expect(window.location.search).toBe("");
		await screen.findByText(copy.success);
	});

	it("shows a retryable service error and retries the in-memory token", async () => {
		window.history.replaceState(
			{},
			"",
			"/signup/verification?token=still-held",
		);
		verifyEmail
			.mockRejectedValueOnce(new Error("service unavailable"))
			.mockResolvedValueOnce({ verified: true });
		const user = userEvent.setup();

		renderPage("bs");
		await screen.findByText(copy.serviceError);
		await user.click(screen.getByRole("button", { name: copy.retry }));
		await screen.findByText(copy.success);
		expect(verifyEmail).toHaveBeenCalledTimes(2);
		expect(verifyEmail).toHaveBeenNthCalledWith(1, "still-held");
		expect(verifyEmail).toHaveBeenNthCalledWith(2, "still-held");
	});

	it("renders generic invalid state and resends without exposing account outcome", async () => {
		window.history.replaceState(
			{},
			"",
			"/en/signup/verification?token=expired",
		);
		verifyEmail.mockRejectedValue(
			new ApiError("invalid", 400, "verification_token_invalid_or_expired"),
		);
		resendVerification.mockResolvedValue({ accepted: true });
		const user = userEvent.setup();

		renderPage("en");
		await screen.findByText(copy.invalid);
		await user.type(
			screen.getByLabelText(copy.emailLabel),
			"amina@example.com",
		);
		await user.click(screen.getByRole("button", { name: copy.resend }));

		expect(resendVerification).toHaveBeenCalledWith("amina@example.com");
		await screen.findByText(copy.resendAccepted);
	});

	it("preserves the locale in the login link after success", async () => {
		window.history.replaceState({}, "", "/en/signup/verification?token=valid");
		verifyEmail.mockResolvedValue({ verified: true });

		renderPage("en");

		await screen.findByText(copy.success);
		expect(
			screen.getByRole("link", { name: copy.login }).getAttribute("href"),
		).toBe("/en/login");
	});

	it("renders the direct no-token state and supports resend", async () => {
		const user = userEvent.setup();
		resendVerification.mockResolvedValue({ accepted: true });
		renderPage("bs");

		await screen.findByText(copy.noToken);
		await user.type(
			screen.getByLabelText(copy.emailLabel),
			"amina@example.com",
		);
		await user.click(screen.getByRole("button", { name: copy.resend }));
		await screen.findByText(copy.resendAccepted);
	});
});
