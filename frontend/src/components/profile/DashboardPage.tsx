import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { localizeHref } from "../../data/navigation";
import {
	type AuthUser,
	clearDashboardCache,
	getCurrentUser,
	getDashboardProfile,
	logout as logoutWithApi,
	UnauthenticatedError,
	type UserMeResponse,
} from "../../lib/api.ts";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import AccountSections from "../ui/AccountSections";
import AccountPage from "./AccountPage";
import EmptyState from "./EmptyState";
import ProfilePage from "./ProfilePage";

const localeRoute = getRouteApi("/{-$locale}");
const showDemoAccounts = import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === "true";

type State =
	| { kind: "checking" }
	| { kind: "demo" }
	| { kind: "error" }
	| { kind: "real"; user: AuthUser; data: UserMeResponse };

function formatDate(value: string, locale: Locale) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "bs-BA", {
		dateStyle: "medium",
	}).format(date);
}

export default function DashboardPage() {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load dashboard translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	if (loaded?.locale !== locale) return null;
	return <DashboardContent key={locale} t={loaded.t.profile} />;
}

function DashboardContent({ t }: { t: Translations<"profile">["profile"] }) {
	const { locale } = localeRoute.useRouteContext();
	const navigate = useNavigate();
	const { viewer, ready, logout: logoutDemo } = useDemoSession();
	const logoutDemoRef = useRef(logoutDemo);
	const [state, setState] = useState<State>({ kind: "checking" });
	const [attempt, setAttempt] = useState(0);
	const attemptRef = useRef(0);
	const decidedRef = useRef(-1);
	const [loggingOut, setLoggingOut] = useState(false);
	const [logoutError, setLogoutError] = useState(false);

	// Fresh /api/auth/me check on every dashboard entry. The demo preview is
	// only used when it is explicitly enabled and no real session exists;
	// it never satisfies or overwrites real authentication.
	useEffect(() => {
		if (decidedRef.current === attempt) return;
		const current = () => attemptRef.current === attempt;
		const goLogin = () =>
			void navigate({
				to: "/{-$locale}/login",
				params: (prev) => ({ ...prev }),
				replace: true,
			});
		void (async () => {
			let user: AuthUser;
			try {
				({ user } = await getCurrentUser());
			} catch (error) {
				if (!current()) return;
				if (showDemoAccounts && viewer) {
					decidedRef.current = attempt;
					setState({ kind: "demo" });
					return;
				}
				// Wait for the demo session to restore before deciding a
				// guest redirect, so an explicit demo entry is not bounced.
				if (showDemoAccounts && !ready) return;
				decidedRef.current = attempt;
				clearDashboardCache();
				if (error instanceof UnauthenticatedError) goLogin();
				else setState({ kind: "error" });
				return;
			}
			try {
				const data = await getDashboardProfile(user.id);
				if (!current()) return;
				decidedRef.current = attempt;
				setState({ kind: "real", user, data });
				if (viewer) logoutDemoRef.current("current");
			} catch (error) {
				if (!current()) return;
				decidedRef.current = attempt;
				clearDashboardCache();
				if (error instanceof UnauthenticatedError) goLogin();
				else setState({ kind: "error" });
			}
		})();
	}, [attempt, navigate, ready, viewer]);

	function retry() {
		attemptRef.current += 1;
		setState({ kind: "checking" });
		setAttempt(attemptRef.current);
	}

	async function handleLogout() {
		setLogoutError(false);
		setLoggingOut(true);
		try {
			await logoutWithApi();
		} catch (error) {
			if (!(error instanceof UnauthenticatedError)) {
				setLogoutError(true);
				setLoggingOut(false);
				return;
			}
		}
		clearDashboardCache();
		logoutDemoRef.current("current");
		void navigate({
			to: "/{-$locale}/login",
			params: (prev) => ({ ...prev }),
			replace: true,
		});
	}

	if (state.kind === "demo") return <ProfilePage />;

	if (state.kind === "checking") {
		return (
			<AccountPage title={t.mine} publicView>
				<p role="status" className="text-lg text-muted">
					{t.dashboard.loading}
				</p>
			</AccountPage>
		);
	}

	if (state.kind === "error") {
		return (
			<AccountPage title={t.mine} publicView>
				<div className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8">
					<h2 className="font-display text-2xl font-semibold">
						{t.dashboard.errorTitle}
					</h2>
					<p className="mt-2 text-muted">{t.dashboard.errorText}</p>
					<button
						type="button"
						onClick={retry}
						className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:brightness-95 focus-visible:outline-2"
					>
						{t.dashboard.retry}
					</button>
				</div>
			</AccountPage>
		);
	}

	const { user, data } = state;
	const { profile } = data;
	const name = `${profile.firstName} ${profile.lastName}`;
	const quizResults = data.savedQuiz.quizResults;
	const sections = ["posts", "replies", "bookmarks", "results"] as const;

	return (
		<AccountPage
			title={t.mine}
			signedIn
			actions={
				<button
					type="button"
					disabled={loggingOut}
					onClick={() => void handleLogout()}
					className="inline-flex min-h-11 cursor-pointer items-center rounded-leaf border-[1.5px] border-muted bg-surface px-4 text-sm font-bold text-muted hover:bg-alt focus-visible:outline-2 disabled:cursor-wait disabled:opacity-60 sm:text-base"
				>
					{t.logOut}
				</button>
			}
		>
			{logoutError && (
				<p
					role="alert"
					className="mb-4 rounded-leaf bg-danger/10 px-4 py-3 font-semibold text-danger"
				>
					{t.dashboard.logoutError}
				</p>
			)}
			<article className="flex flex-col items-center gap-5 rounded-campus border-[1.5px] border-sage bg-surface px-5 py-7 text-center text-text wrap-anywhere lg:flex-row lg:gap-8 lg:p-8 lg:text-left">
				<div className="flex max-w-full flex-col items-center gap-2 lg:w-36 lg:shrink-0">
					<span
						aria-hidden="true"
						className="relative flex size-26 shrink-0 items-center justify-center overflow-hidden rounded-full bg-alt font-display text-4xl font-semibold text-text"
					>
						{profile.avatarUrl ? (
							<img
								alt=""
								src={profile.avatarUrl}
								className="absolute inset-0 size-full object-cover"
							/>
						) : (
							`${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`
						)}
					</span>
					<p className="text-center text-sm font-medium text-muted">
						@{profile.username}
					</p>
				</div>
				<div className="min-w-0 lg:flex-1 lg:self-stretch lg:border-l lg:border-sage lg:pl-8 lg:py-1">
					<div className="flex flex-col items-center gap-2 lg:flex-row lg:flex-wrap lg:gap-x-4">
						<h2 className="font-display text-[30px] leading-tight font-semibold lg:text-[36px]">
							{name}
						</h2>
						<span className="rounded-[4px_12px] bg-alt px-3 py-1 text-sm font-bold">
							{t.dashboard.roles[user.role]}
						</span>
					</div>
					{profile.bio && (
						<p className="mt-3 max-w-[58ch] leading-relaxed text-muted">
							{profile.bio}
						</p>
					)}
					<dl className="mt-4 grid gap-2 text-sm sm:text-base">
						<div className="flex flex-wrap justify-center gap-x-2 lg:justify-start">
							<dt className="font-bold">{t.dashboard.email}</dt>
							<dd className="text-muted">{profile.email}</dd>
						</div>
						<div className="flex flex-wrap justify-center gap-x-2 lg:justify-start">
							<dt className="font-bold">{t.dashboard.memberSince}</dt>
							<dd className="text-muted">
								{formatDate(profile.createdAt, locale)}
							</dd>
						</div>
					</dl>
				</div>
			</article>
			<AccountSections
				tabs={sections}
				initial="posts"
				label={t.activity}
				labels={t}
			>
				{(tab) =>
					tab === "results" ? (
						quizResults.length > 0 ? (
							<div className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8">
								<ul className="grid gap-3">
									{quizResults.map((result) => (
										<li
											key={result.id}
											className="flex flex-wrap items-center justify-between gap-2 rounded-leaf bg-alt px-4 py-3"
										>
											<span className="font-bold">
												{t.dashboard.hollandCode}: {result.hollandCode}
											</span>
											<span className="text-sm text-muted">
												{formatDate(result.createdAt, locale)}
											</span>
										</li>
									))}
								</ul>
							</div>
						) : (
							<EmptyState
								title={t.noResults}
								description={t.noQuiz}
								action={t.take}
								href={localizeHref("/quiz", locale)}
							/>
						)
					) : (
						<div className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8">
							<h2 className="font-display text-2xl font-semibold">
								{t.dashboard.unavailableTitle}
							</h2>
							<p className="mt-2 text-muted">{t.dashboard.unavailableText}</p>
						</div>
					)
				}
			</AccountSections>
		</AccountPage>
	);
}
