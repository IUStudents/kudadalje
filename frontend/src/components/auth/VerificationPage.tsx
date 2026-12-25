import { type HistoryState, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { localizeHref } from "../../data/navigation";

import BaseLayout from "../../layouts/BaseLayout";
import { ApiError, resendVerification, verifyEmail } from "../../lib/api";
import type { Locale, Translations } from "../../lib/locale";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";

type State = "loading" | "success" | "invalid" | "service" | "no-token";

export default function VerificationPage({
	locale,
	registrationNotice,
	forumIntent,
	t: {
		auth: { verification: copy },
	},
}: {
	locale: Locale;
	forumIntent?: HistoryState["forumIntent"];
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
						: state === "service"
							? copy.serviceError
							: state === "no-token"
								? copy.noToken
								: copy.loading;
	return (
		<BaseLayout>
			<Header />
			<main className="min-h-dvh py-28">
				<Container>
					<section className="mx-auto max-w-xl rounded-leaf bg-surface p-6 shadow-lg sm:p-10">
						<h1
							ref={heading}
							tabIndex={-1}
							className="text-3xl font-bold text-text"
						>
							{copy.title}
						</h1>
						<p
							className="mt-4 text-text"
							role={
								state === "service" || state === "invalid" ? "alert" : "status"
							}
						>
							{message}
						</p>
						{state === "success" && !forumIntent && (
							<a
								className="mt-6 inline-flex min-h-11 items-center rounded-leaf bg-primary px-5 font-bold text-white"
								href={localizeHref("/login", locale)}
							>
								{copy.login}
							</a>
						)}{" "}
						{state === "success" && forumIntent && (
							<Link
								className="mt-6 inline-flex min-h-11 items-center rounded-leaf bg-primary px-5 font-bold text-white"
								to="/{-$locale}/login"
								params={{ locale: locale === "en" ? "en" : undefined }}
								state={({ forumIntent, bookmarkIntent }) => ({
									forumIntent,
									bookmarkIntent,
								})}
							>
								{copy.login}
							</Link>
						)}
						{state === "service" && tokenRef.current && (
							<button
								type="button"
								disabled={verifyPending.current}
								onClick={() =>
									tokenRef.current && void submitToken(tokenRef.current)
								}
								className="mt-4 min-h-11 rounded-leaf border px-5 font-bold"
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
									className="min-h-11 w-full rounded-leaf border border-line bg-surface px-3 text-text"
								/>
								<button
									type="submit"
									disabled={resendPending}
									className="min-h-11 rounded-leaf bg-primary px-5 font-bold text-white disabled:opacity-60"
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
