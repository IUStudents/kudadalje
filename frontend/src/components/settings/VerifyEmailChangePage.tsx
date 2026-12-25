import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import BaseLayout from "../../layouts/BaseLayout";
import {
	ApiError,
	clearSettingsCache,
	profileKey,
	verifyEmailChange,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import { outline } from "../ui/ConfirmationDialog";
import Container from "../ui/Container";
import { card, submitButton } from "../ui/FormField";

type State =
	| "loading"
	| "success"
	| "invalid"
	| "conflict"
	| "rate-limited"
	| "service"
	| "no-token";

export default function VerifyEmailChangePage({
	locale,
	t: {
		settings: { emailChangeVerify: copy },
	},
}: {
	locale: Locale;
	t: Translations<"settings">;
}) {
	const heading = useRouteHeadingFocus();
	const queryClient = useQueryClient();
	const { status, refreshSession } = useAuth();
	const submitted = useRef(false);
	const verifyPending = useRef(false);
	const tokenRef = useRef<string | null>(null);
	const [state, setState] = useState<State>("loading");
	const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);

	const submitToken = useCallback(
		async (token: string) => {
			if (verifyPending.current) return;
			verifyPending.current = true;
			tokenRef.current = token;
			setState("loading");
			try {
				const result = await verifyEmailChange(token);
				tokenRef.current = null;
				setConfirmedEmail(result.email);
				setState("success");
				clearSettingsCache(queryClient);
				queryClient.removeQueries({ queryKey: profileKey });
				void refreshSession();
			} catch (error) {
				if (error instanceof ApiError) {
					if (
						error.code === "email_change_token_invalid_or_expired" ||
						error.status === 400
					)
						setState("invalid");
					else if (error.status === 409) setState("conflict");
					else if (error.status === 429) setState("rate-limited");
					else setState("service");
				} else setState("service");
			} finally {
				verifyPending.current = false;
			}
		},
		[queryClient, refreshSession],
	);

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

	const success = state === "success";
	const message =
		state === "success"
			? formatMessage(copy.successBody, { email: confirmedEmail ?? "" })
			: state === "invalid"
				? copy.invalid
				: state === "conflict"
					? copy.conflict
					: state === "rate-limited"
						? copy.rateLimited
						: state === "service"
							? copy.serviceError
							: state === "no-token"
								? copy.noToken
								: copy.loading;
	const failed =
		state === "invalid" ||
		state === "conflict" ||
		state === "rate-limited" ||
		state === "service";
	const linkClass = success
		? `${submitButton} inline-flex items-center justify-center no-underline sm:w-auto`
		: `${outline} no-underline`;
	const params = { locale: locale === "en" ? "en" : undefined } as const;

	return (
		<BaseLayout>
			<Header />
			<main className="academic-pattern-page min-h-dvh py-28">
				<Container>
					<section className={`${card} mx-auto max-w-xl shadow-lg`}>
						<h1
							ref={heading}
							tabIndex={-1}
							className="font-display text-3xl font-semibold text-text focus-visible:outline-text"
						>
							{success ? copy.successHeading : copy.title}
						</h1>
						<p
							role={failed ? "alert" : "status"}
							className={`mt-4 wrap-anywhere ${failed ? "text-danger" : "text-text"}`}
						>
							{message}
						</p>
						<div className="mt-6 flex flex-wrap items-center gap-3">
							{(state === "service" || state === "rate-limited") &&
								tokenRef.current && (
									<button
										type="button"
										onClick={() =>
											tokenRef.current && void submitToken(tokenRef.current)
										}
										className={outline}
									>
										{copy.retry}
									</button>
								)}
							{state !== "loading" &&
								(status === "authenticated" ? (
									<Link
										to="/{-$locale}/settings"
										params={params}
										search={{ tab: "account" }}
										className={linkClass}
									>
										{copy.backToSettings}
									</Link>
								) : (
									<Link
										to="/{-$locale}/login"
										params={params}
										className={linkClass}
									>
										{copy.goToLogin}
									</Link>
								))}
						</div>
					</section>
				</Container>
			</main>
			<Footer />
		</BaseLayout>
	);
}
