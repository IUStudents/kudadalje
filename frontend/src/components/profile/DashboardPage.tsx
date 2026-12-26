import {
	type InfiniteData,
	useInfiniteQuery,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import {
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useRef,
} from "react";
import { localizeHref } from "../../data/navigation";
import {
	clearDashboardCache,
	type DashboardTab,
	type DashboardTabPage,
	dashboardQuery,
	dashboardTabOptions,
	UnauthenticatedError,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { waitForBookmarkWrites } from "../../lib/bookmarks";
import { useDashboardBookmarks } from "../../lib/useDashboardBookmarks";
import AccountSections from "../ui/AccountSections";
import { Icon } from "../ui/Icon";
import { AccountLayout } from "./AccountPage";
import Avatar from "./Avatar";
import DashboardContent, { formatDate } from "./DashboardContent";
import EmptyState from "./EmptyState";

const route = getRouteApi("/{-$locale}/dashboard");
type DashboardSection = DashboardTab | "results";

export default function DashboardPage() {
	const { locale } = route.useRouteContext();
	const {
		t: { profile: t, universityDetail },
	} = route.useLoaderData();
	const navigate = useNavigate();
	const { user, status, verified, refreshSession, expireSession } = useAuth();
	const queryClient = useQueryClient();
	const selectedTab = route.useSearch().tab ?? "posts";
	const userId = verified ? user?.id : undefined;
	const activeDashboardTab = selectedTab === "results" ? "posts" : selectedTab;
	const dashboardTabQuery = useInfiniteQuery({
		...dashboardTabOptions(userId ?? "", activeDashboardTab, locale),
		enabled:
			!!userId &&
			selectedTab !== "results" &&
			activeDashboardTab !== "bookmarks",
	});
	const { data, error, refetch } = useQuery({
		...dashboardQuery(userId ?? ""),
		enabled: !!userId,
	});
	const bookmarkBranch = useDashboardBookmarks({
		ownerId: userId,
		locale,
		active:
			selectedTab === "bookmarks" &&
			verified &&
			status === "authenticated" &&
			!!userId &&
			!!data &&
			data.profile.id === userId,
		messages: {
			removed: t.removed,
			removeError: t.dashboard.content.removeError,
			undoError: t.dashboard.content.undoError,
		},
	});
	const sections = [
		"posts",
		"replies",
		"bookmarks",
		"results",
	] as const satisfies readonly DashboardSection[];
	const intent = useRef<{
		tab?: DashboardTab;
		timer?: ReturnType<typeof setTimeout>;
	}>({});
	const focusRestore = useRef<
		| {
				tab: DashboardSection;
				source: HTMLElement;
		  }
		| undefined
	>(undefined);
	const cancelIntent = useCallback(() => {
		if (intent.current.timer !== undefined) {
			clearTimeout(intent.current.timer);
		}
		intent.current = {};
	}, []);
	const canPrefetch = useCallback(
		(tab: DashboardTab) => {
			if (
				tab === selectedTab ||
				!verified ||
				status !== "authenticated" ||
				!userId ||
				!data ||
				data.profile.id !== userId
			)
				return false;
			const options = dashboardTabOptions(userId, tab, locale);
			const state = queryClient.getQueryState<InfiniteData<DashboardTabPage>>(
				options.queryKey,
			);
			if (state?.fetchStatus === "fetching") return false;
			const pages = state?.data?.pages.length ?? 0;
			if (pages > 1) return false;
			const staleAfter =
				tab === "bookmarks" ? Number.POSITIVE_INFINITY : 15_000;
			return (
				!state?.dataUpdatedAt || Date.now() - state.dataUpdatedAt > staleAfter
			);
		},
		[data, locale, queryClient, selectedTab, status, userId, verified],
	);
	const prefetchTab = useCallback(
		(tab: DashboardTab) => {
			if (!userId || !canPrefetch(tab)) return;
			const prefetch = async () => {
				if (tab === "bookmarks")
					await waitForBookmarkWrites(queryClient, userId, "dashboard");
				if (!canPrefetch(tab)) return;
				await queryClient.prefetchInfiniteQuery(
					dashboardTabOptions(userId, tab, locale),
				);
			};
			void prefetch().catch(() => undefined);
		},
		[canPrefetch, locale, queryClient, userId],
	);
	const onPointerEnter = useCallback(
		(tab: DashboardSection, event: ReactPointerEvent<HTMLButtonElement>) => {
			cancelIntent();
			if (
				event.pointerType === "touch" ||
				tab === "results" ||
				!canPrefetch(tab)
			)
				return;
			intent.current = {
				tab,
				timer: setTimeout(() => {
					intent.current.timer = undefined;
					prefetchTab(tab);
				}, 150),
			};
		},
		[canPrefetch, cancelIntent, prefetchTab],
	);
	const onFocus = useCallback(
		(tab: DashboardSection) => {
			cancelIntent();
			if (tab !== "results") prefetchTab(tab);
		},
		[cancelIntent, prefetchTab],
	);
	const onChange = useCallback(
		(next: DashboardSection) => {
			cancelIntent();
			if (next === selectedTab) return;
			const activeElement = document.activeElement;
			if (
				activeElement instanceof HTMLElement &&
				(activeElement.getAttribute("role") === "tab" ||
					activeElement.hasAttribute("data-account-sections-select"))
			) {
				focusRestore.current = { tab: next, source: activeElement };
			}
			void navigate({
				to: "/{-$locale}/dashboard",
				params: { locale: locale === "en" ? "en" : undefined },
				search: (prev) => ({
					...prev,
					tab: next === "posts" ? undefined : next,
				}),
				resetScroll: false,
			});
		},
		[cancelIntent, locale, navigate, selectedTab],
	);
	const intentScope = `${selectedTab}:${userId ?? ""}:${verified}:${status}`;
	useEffect(() => {
		if (intentScope) cancelIntent();
	}, [cancelIntent, intentScope]);
	useEffect(() => {
		const pending = focusRestore.current;
		if (!pending || !verified || pending.tab !== selectedTab) return;
		const activeElement = document.activeElement;
		if (activeElement !== pending.source && activeElement !== document.body) {
			focusRestore.current = undefined;
			return;
		}
		const controls = Array.from(
			document.querySelectorAll<HTMLElement>(
				'[role="tab"][data-account-section-tab]',
			),
		);
		const target =
			pending.source.getAttribute("role") === "tab"
				? controls.find(
						(control) => control.dataset.accountSectionTab === selectedTab,
					)
				: document.querySelector<HTMLElement>("[data-account-sections-select]");
		target?.focus();
		focusRestore.current = undefined;
	}, [selectedTab, verified]);
	useEffect(() => {
		if (status !== "authenticated") focusRestore.current = undefined;
	}, [status]);
	const onAuthFailure = useCallback(() => {
		clearDashboardCache(queryClient, userId);
		expireSession();
		void navigate({
			to: "/{-$locale}/login",
			params: (prev) => ({ ...prev }),
			replace: true,
		});
	}, [expireSession, navigate, queryClient, userId]);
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
	return (
		<AccountLayout
			title={t.mine}
			actions={
				<Link
					to="/{-$locale}/settings"
					params={{ locale: locale === "en" ? "en" : undefined }}
					className="inline-flex min-h-11 cursor-pointer items-center rounded-leaf border-[1.5px] border-muted bg-surface px-4 text-sm font-bold text-muted hover:bg-alt focus-visible:outline-2 disabled:cursor-wait disabled:opacity-60 sm:text-base"
				>
					{t.edit}
				</Link>
			}
		>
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
				value={selectedTab}
				label={t.activity}
				labels={t}
				onChange={onChange}
				onPointerEnter={onPointerEnter}
				onPointerLeave={(_tab) => cancelIntent()}
				onPointerCancel={(_tab) => cancelIntent()}
				onFocus={onFocus}
			>
				{(tab) =>
					tab !== selectedTab ? null : tab === "results" ? (
						quizResults.length > 0 ? (
							<div className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8">
								<ul className="grid gap-3">
									{quizResults.map((result) => (
										<li key={result.id}>
											<Link
												to="/{-$locale}/quiz/results/$resultId"
												params={{
													locale: locale === "en" ? "en" : undefined,
													resultId: result.id,
												}}
												className="group flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-leaf bg-alt px-4 py-3 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2"
											>
												<span className="flex flex-wrap items-center gap-x-3 gap-y-1">
													<span className="font-bold">
														{t.dashboard.hollandCode}: {result.hollandCode}
													</span>
													<span className="text-sm text-muted">
														{formatDate(result.createdAt, locale)}
													</span>
												</span>
												<span className="inline-flex items-center gap-1 text-sm font-bold text-muted group-hover:text-text">
													{t.dashboard.viewQuizResult}
													<Icon name="arrow-right" className="size-4" />
												</span>
											</Link>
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
						<DashboardContent
							key={`${user.id}:${tab}`}
							universityDetail={universityDetail}
							tab={tab}
							locale={locale}
							t={t}
							query={
								tab === "bookmarks" ? bookmarkBranch.query : dashboardTabQuery
							}
							bookmarkBranch={tab === "bookmarks" ? bookmarkBranch : undefined}
							onAuthFailure={onAuthFailure}
						/>
					)
				}
			</AccountSections>
		</AccountLayout>
	);
}
