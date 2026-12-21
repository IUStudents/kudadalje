import {
	getRouteApi,
	Link,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import BaseLayout from "../../layouts/BaseLayout";
import {
	ApiError,
	getCurrentUser,
	type LoginRequest,
	login as loginWithApi,
	UnauthenticatedError,
} from "../../lib/api.ts";
import { resolveBookmarkIntent } from "../../lib/bookmarkIntent";
import { useDemoSession } from "../../lib/demoSession";
import { resolveForumIntent } from "../../lib/forum/intent";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { link } from "../ui/FormField";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import type { Mode } from "./useAuthModeTransition";

const localeRoute = getRouteApi("/{-$locale}");
const showDemoAccounts = import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === "true";
type LoginError = "invalid" | "service";

/** Where focus goes once the incoming form has landed. */
const focusTargetId = (mode: Mode) =>
	mode === "signup" ? "auth-form-title" : "login-email";

// A switch remounts the page, so the incoming form's focus request survives
// as a module-scope flag rather than component state.
let pendingFocus = false;
const requestPendingFocus = () => {
	pendingFocus = true;
};
const takePendingFocus = () => {
	const was = pendingFocus;
	pendingFocus = false;
	return was;
};

export default function AuthPage({ mode }: { mode: Mode }) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"auth" | "profile">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["auth", "profile"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active) console.error("Failed to load auth translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	if (loaded?.locale !== locale) return null;
	return <AuthPageContent key={`${locale}-${mode}`} mode={mode} t={loaded.t} />;
}

function AuthPageContent({
	mode,
	t: { auth: t, profile },
}: {
	mode: Mode;
	t: Translations<"auth" | "profile">;
}) {
	const {
		viewer,
		accounts,
		login,
		logout: logoutDemo,
		ready,
	} = useDemoSession();
	const logoutDemoRef = useRef(logoutDemo);
	const { locale } = localeRoute.useRouteContext();
	const bookmarkIntent = useLocation({
		select: (location) => location.state.bookmarkIntent,
	});
	const bookmark = !viewer
		? resolveBookmarkIntent(bookmarkIntent, locale)
		: undefined;
	const forumIntent = useLocation({
		select: (location) => location.state.forumIntent,
	});
	const forum =
		!viewer && !bookmark ? resolveForumIntent(forumIntent, locale) : undefined;
	const [selected, setSelected] = useState("");
	const demo =
		accounts.find((a) => a.profile.username === selected) ?? accounts[0];
	const navigate = useNavigate();
	const heading = useRouteHeadingFocus();

	const signup = mode === "signup";
	const copy = t[mode];
	const nextMode: Mode = signup ? "login" : "signup";
	const [authChecking, setAuthChecking] = useState(mode === "login");
	const [authCheckError, setAuthCheckError] = useState(false);
	const [loginPending, setLoginPending] = useState(false);
	const [loginError, setLoginError] = useState<LoginError | null>(null);

	useEffect(() => {
		if (signup) return;
		let active = true;
		void getCurrentUser()
			.then(() => {
				if (!active) return;
				logoutDemoRef.current("current");
				void navigate({
					to: "/{-$locale}/dashboard",
					params: (prev) => ({ ...prev }),
					replace: true,
				});
			})
			.catch((error: unknown) => {
				if (!active) return;
				setAuthChecking(false);
				if (!(error instanceof UnauthenticatedError)) setAuthCheckError(true);
			});
		return () => {
			active = false;
		};
	}, [navigate, signup]);

	// A switch remounts the page, so focus the incoming form's first field on
	// mount only when the previous page was the partner route.
	// Header links and history land on
	// the page heading instead, via the route focus hook above.
	// biome-ignore lint/correctness/useExhaustiveDependencies: mount only
	useEffect(() => {
		if (takePendingFocus()) {
			document
				.getElementById(focusTargetId(mode))
				?.focus({ preventScroll: true });
		}
	}, []);

	function switchModes() {
		requestPendingFocus();
		void navigate({
			to: nextMode === "signup" ? "/{-$locale}/signup" : "/{-$locale}/login",
			params: (prev) => ({ ...prev }),
			state: { bookmarkIntent, forumIntent },
			replace: !!(bookmark || forum),
		});
	}

	async function handleSubmit(input: LoginRequest) {
		setLoginError(null);
		setLoginPending(true);
		try {
			await loginWithApi(input);
			logoutDemoRef.current("current");
			void navigate({
				to: "/{-$locale}/dashboard",
				params: (prev) => ({ ...prev }),
				replace: true,
			});
		} catch (error: unknown) {
			setLoginError(
				error instanceof UnauthenticatedError ||
					(error instanceof ApiError && error.status === 401)
					? "invalid"
					: "service",
			);
		} finally {
			setLoginPending(false);
		}
	}

	if (!signup && authChecking) return null;

	return (
		<BaseLayout>
			<Header />
			<section
				aria-labelledby="auth-title"
				className="academic-pattern-page flex min-h-dvh flex-col justify-center pt-16 lg:px-5 lg:pt-18"
			>
				<Container
					data-layout={mode}
					className={`auth-layout grid items-center gap-5 py-7 lg:gap-12 lg:px-0 ${signup ? "lg:py-4" : "lg:py-10"}`}
				>
					<div className="auth-column hidden lg:block">
						<h1
							id="auth-title"
							ref={heading}
							tabIndex={-1}
							className="mt-3 w-fit rounded-sm font-display text-4xl leading-[1.12] font-semibold text-text focus-visible:outline-text lg:mt-6 lg:text-[56px]"
						>
							{copy.title}
						</h1>
						<p className="mt-6 max-w-[62ch] text-lg text-muted">{copy.intro}</p>
						<ul className="mt-6 grid gap-3">
							{copy.benefits.map((benefit) => (
								<li key={benefit} className="flex items-center gap-3">
									<span
										aria-hidden="true"
										className="grid size-8 shrink-0 place-items-center rounded-full bg-alt font-bold text-text"
									>
										✓
									</span>
									{benefit}
								</li>
							))}
						</ul>
					</div>

					<div className="auth-panel min-w-0">
						{authCheckError && !signup && (
							<p
								role="alert"
								className="mb-4 rounded-leaf bg-danger/10 px-4 py-3 font-semibold text-danger"
							>
								{t.login.authCheckError}
							</p>
						)}
						{bookmark && !signup && (
							<p
								role="status"
								className="mb-4 rounded-leaf bg-alt px-4 py-3 font-bold text-text wrap-anywhere"
							>
								{formatMessage(t.login.saveBookmark, { name: bookmark.name })}
							</p>
						)}
						{signup ? (
							<RegisterForm className="auth-form" t={t} onSubmit={() => {}} />
						) : (
							<LoginForm
								className="auth-form"
								t={t}
								onSubmit={handleSubmit}
								pending={loginPending}
								error={
									loginError === "invalid"
										? t.login.invalidCredentials
										: loginError === "service"
											? t.login.serviceError
											: undefined
								}
							/>
						)}
						{!signup &&
							showDemoAccounts &&
							!viewer &&
							ready &&
							(demo ? (
								<div className="mt-5 rounded-campus border-[1.5px] border-sage bg-surface p-5">
									<label className="block font-bold text-text">
										{profile.demoRole}
										<select
											value={demo.profile.username}
											onChange={(e) => setSelected(e.target.value)}
											className="mt-2 min-h-11 w-full rounded-leaf border border-muted bg-bg px-3 font-normal text-text"
										>
											{accounts.map((a) => (
												<option
													key={a.profile.username}
													value={a.profile.username}
												>
													{profile.roles[a.profile.role]} · @
													{a.profile.username}
												</option>
											))}
										</select>
									</label>
									<p className="mt-2 text-sm text-muted">{profile.demoInfo}</p>
									<button
										type="button"
										className="mt-4 min-h-11 w-full cursor-pointer rounded-leaf border-2 border-muted bg-surface px-4 py-2 font-bold text-text transition-colors hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2"
										onClick={() => {
											login(
												demo.profile.username,
												bookmark?.key,
												forum?.params.uni,
											);
											if (forum) {
												void navigate({ ...forum, replace: true });
												return;
											}
											if (bookmark) {
												void navigate({
													...bookmark.destination,
													replace: true,
												});
												return;
											}
											void navigate({
												to: "/{-$locale}/dashboard",
												params: (prev) => ({ ...prev }),
											});
										}}
									>
										{demo.inactive ? profile.reactivate : t.login.demo}
									</button>
								</div>
							) : (
								<p className="mt-4 text-muted">{profile.noAccounts}</p>
							))}
						<p className="mt-5 border-t border-sage pt-3 text-center text-muted">
							{copy.switchPrompt}{" "}
							<Link
								className={link}
								to={signup ? "/{-$locale}/login" : "/{-$locale}/signup"}
								params={(prev) => ({ ...prev })}
								onClick={(event) => {
									event.preventDefault();
									switchModes();
								}}
							>
								{copy.switchLink}
							</Link>
						</p>
					</div>
				</Container>
				<p role="status" className="sr-only">
					{`${copy.title} ${copy.formTitle}`}
				</p>
			</section>
			<Footer />
		</BaseLayout>
	);
}
