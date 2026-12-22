import { useQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { localizeHref } from "../../data/navigation";
import { dashboardQuery, UnauthenticatedError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import type { Locale } from "../../lib/locale";
import AccountSections from "../ui/AccountSections";
import { AccountLayout } from "./AccountPage";
import Avatar from "./Avatar";
import { DashboardPosts, DashboardReplies } from "./DashboardActivity";
import EmptyState from "./EmptyState";

const route = getRouteApi("/{-$locale}/dashboard");
function formatDate(value: string, locale: Locale) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "bs-BA", {
		dateStyle: "medium",
	}).format(date);
}

export default function DashboardPage() {
	const { locale } = route.useRouteContext();
	const {
		t: { profile: t },
	} = route.useLoaderData();
	const navigate = useNavigate();
	const {
		user,
		status,
		verified,
		refreshSession,
		expireSession,
		logout,
		loggingOut,
		logoutError,
	} = useAuth();
	const userId = verified ? user?.id : undefined;
	const { data, error, refetch } = useQuery({
		...dashboardQuery(userId ?? ""),
		enabled: !!userId,
	});
	useEffect(() => {
		if (verified && status === "guest") {
			void navigate({
				to: "/{-$locale}/login",
				params: (prev) => ({ ...prev }),
				replace: true,
			});
		}
	}, [verified, status, navigate]);

	useEffect(() => {
		if (userId && error instanceof UnauthenticatedError) expireSession();
	}, [error, userId, expireSession]);

	function retry() {
		if (status === "error") void refreshSession();
		else void refetch();
	}
	if (
		verified &&
		(status === "error" ||
			(user && error && !(error instanceof UnauthenticatedError)))
	) {
		return (
			<AccountLayout title={t.mine}>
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
			</AccountLayout>
		);
	}

	if (!verified || !user || !data || data.profile.id !== user.id)
		return (
			<AccountLayout title={t.mine}>
				<p role="status" className="text-lg text-muted">
					{t.dashboard.loading}
				</p>
			</AccountLayout>
		);
	const { profile } = data;
	const name = `${profile.firstName} ${profile.lastName}`;
	const quizResults = data.savedQuiz.quizResults;
	const sections = ["posts", "replies", "bookmarks", "results"] as const;

	return (
		<AccountLayout
			title={t.mine}
			actions={
				<button
					type="button"
					disabled={loggingOut}
					onClick={() => void logout()}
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
					<Avatar profile={profile} large showBadge={false} />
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
				{(tab, active) =>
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
					) : tab === "posts" ? (
						<DashboardPosts
							key={user.id}
							userId={user.id}
							active={active}
							locale={locale}
							t={t}
						/>
					) : tab === "replies" ? (
						<DashboardReplies
							key={user.id}
							userId={user.id}
							active={active}
							locale={locale}
							t={t}
						/>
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
		</AccountLayout>
	);
}
