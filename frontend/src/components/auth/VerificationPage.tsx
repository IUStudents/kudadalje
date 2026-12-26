import { type HistoryState, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import BaseLayout from "../../layouts/BaseLayout";
import { ApiError, resendVerification, verifyEmail } from "../../lib/api";
import type { Locale, Translations } from "../../lib/locale";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import { outline } from "../ui/ConfirmationDialog";
import Container from "../ui/Container";
import {
	card,
	fieldBase,
	fieldIdle,
	focus,
	submitButton,
} from "../ui/FormField";

type State =
	"loading" | "success" | "invalid" | "rate-limited" | "service" | "no-token";

export default function VerificationPage({
	locale,
	redirect,
	registrationNotice,
	forumIntent,
	bookmarkIntent,
	t: {
		auth: { verification: copy },
	},
}: {
	locale: Locale;
	redirect?: string;
	forumIntent?: HistoryState["forumIntent"];
	bookmarkIntent?: HistoryState["bookmarkIntent"];
	registrationNotice?: HistoryState["registrationNotice"];
	t: Translations<"auth">;
}) {
	const heading = useRouteHeadingFocus();
	const submitted = useRef(false);
	const verifyPending = useRef(false);
	const resendPendingRef = useRef(false);
	const tokenRef = useRef<string | null>(null);
	const [state, setState] = useState<State>("loading");
	const [email, setEmail] = useState("");
	const [resendPending, setResendPending] = useState(false);
	const [resendAccepted, setResendAccepted] = useState(false);

	const submitToken = useCallback(async (token: string) => {
		if (verifyPending.current) return;
		verifyPending.current = true;
		tokenRef.current = token;
		setState("loading");
		try {
			await verifyEmail(token);
			tokenRef.current = null;
			setState("success");
		} catch (error) {
			setState(
				error instanceof ApiError &&
					error.code === "verification_token_invalid_or_expired"
					? "invalid"
					: error instanceof ApiError && error.status === 429
						? "rate-limited"
						: "service",
			);
		} finally {
			verifyPending.current = false;
		}
	}, []);

	useEffect(() => {
		if (submitted.current) return;
		submitted.current = true;
		const url = new URL(window.location.href);
		const token = url.searchParams.get("token");
		if (!token) {
			setState("no-token");
			return;
		}
		url.searchParams.delete("token");
		window.history.replaceState(
			window.history.state,
			"",
			`${url.pathname}${url.search}${url.hash}`,
		);
		void submitToken(token);
	}, [submitToken]);

	async function handleResend(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (resendPendingRef.current) return;
		resendPendingRef.current = true;
		setResendPending(true);
		setResendAccepted(false);
		try {
			await resendVerification(email.trim());
			setResendAccepted(true);
		} catch {
			setResendAccepted(true);
		} finally {
			resendPendingRef.current = false;
			setResendPending(false);
		}
	}

	const showResend =
		registrationNotice === "failed" ||
		state === "no-token" ||
		state === "invalid" ||
		state === "rate-limited" ||
		state === "service";
	const message =
		registrationNotice === "failed"
			? copy.registrationDeliveryFailed
			: registrationNotice === "sent"
				? copy.registrationSent
				: state === "success"
					? copy.success
					: state === "invalid"
						? copy.invalid
						: state === "rate-limited"
							? copy.rateLimited
							: state === "service"
								? copy.serviceError
								: state === "no-token"
									? copy.noToken
									: copy.loading;
	const loginClass = `${submitButton} mt-6 inline-flex items-center justify-center no-underline sm:w-auto sm:min-w-44`;
	const loginParams = { locale: locale === "en" ? "en" : undefined } as const;
	const success = state === "success";

	return (
		<BaseLayout>
			<Header />
			<main className="academic-pattern-page min-h-dvh py-28">
				<Container>
					<section
						className={`${card} mx-auto max-w-xl shadow-lg ${success ? "text-center" : ""}`}
					>
						{success && (
							<div
								role="img"
								aria-label={copy.successIconLabel}
								className="verification-check-pop mx-auto grid size-22 place-items-center rounded-full bg-success-bg"
							>
								<span className="grid size-16 place-items-center rounded-full bg-success text-on-success">
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="3.2"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
										className="size-9"
									>
										<path d="M5 13l4.5 4.5L19 7.5" />
									</svg>
								</span>
							</div>
						)}
						<h1
							ref={heading}
							tabIndex={-1}
							className={`font-display font-semibold text-text focus-visible:outline-text ${
								success ? "mt-5 text-3xl sm:text-4xl" : "text-3xl"
							}`}
						>
							{success ? copy.successHeading : copy.title}
						</h1>
						<p
							className={`mt-3 wrap-anywhere ${success ? "text-muted" : "text-text"}`}
							role={
								state === "service" ||
								state === "invalid" ||
								state === "rate-limited"
									? "alert"
									: "status"
							}
						>
							{message}
						</p>
						{success && (
							<Link
								className={loginClass}
								to="/{-$locale}/login"
								params={loginParams}
								search={redirect ? { redirect } : {}}
								state={
									forumIntent || bookmarkIntent
										? (prev) => ({
												forumIntent: forumIntent ?? prev.forumIntent,
												bookmarkIntent: bookmarkIntent ?? prev.bookmarkIntent,
											})
										: undefined
								}
							>
								{copy.login}
							</Link>
						)}
						{(state === "service" || state === "rate-limited") &&
							tokenRef.current && (
								<button
									type="button"
									disabled={verifyPending.current}
									onClick={() =>
										tokenRef.current && void submitToken(tokenRef.current)
									}
									className={`${outline} mt-4`}
								>
									{copy.retry}
								</button>
							)}
						{showResend && (
							<form className="mt-8 space-y-4" onSubmit={handleResend}>
								<label
									className="block font-semibold text-text"
									htmlFor="verification-email"
								>
									{copy.emailLabel}
								</label>
								<input
									id="verification-email"
									name="email"
									type="email"
									autoComplete="email"
									required
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									className={`${fieldBase} ${fieldIdle} h-11 px-3`}
								/>
								<button
									type="submit"
									disabled={resendPending}
									className={`${submitButton} ${focus} disabled:opacity-60 sm:w-auto`}
								>
									{resendPending ? copy.resendPending : copy.resend}
								</button>
								{resendAccepted && (
									<p role="status" className="text-text">
										{copy.resendAccepted}
									</p>
								)}
							</form>
						)}
					</section>
				</Container>
			</main>
			<Footer />
		</BaseLayout>
	);
}
