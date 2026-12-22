import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { localizeHref, programLink } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import {
	ApiError,
	clearDashboardCache,
	type DashboardBookmark,
	type DashboardPost,
	type DashboardReply,
	type DashboardTab,
	type DashboardTabItem,
	getDashboardTabCache,
	getDashboardTabPage,
	setDashboardTabCache,
	UnauthenticatedError,
} from "../../lib/api";
import type { Locale, Translations } from "../../lib/locale";
import EmptyState from "./EmptyState";

const pageSize = 20;
type ProfileTranslations = Translations<"profile">["profile"];

type PanelState = {
	items: DashboardTabItem[];
	page: number;
	pageSize: number;
	total: number;
	loading: boolean;
	loadingMore: boolean;
	error: boolean;
	loadMoreError: boolean;
};

function itemKey(item: DashboardTabItem) {
	return "type" in item ? `${item.type}:${item.id}` : item.id;
}

function mergeItems(
	existing: DashboardTabItem[],
	incoming: DashboardTabItem[],
) {
	const seen = new Set(existing.map(itemKey));
	return [
		...existing,
		...incoming.filter((item) => {
			const key = itemKey(item);
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		}),
	];
}

function formatDate(value: string, locale: Locale) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "bs-BA", {
		dateStyle: "medium",
	}).format(date);
}

function statusLabel(status: DashboardPost["status"], t: ProfileTranslations) {
	return t.dashboard.status[status];
}

function DashboardError({
	t,
	onRetry,
}: {
	t: ProfileTranslations;
	onRetry: () => void;
}) {
	return (
		<div className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text">
			<h2 className="font-display text-2xl font-semibold">
				{t.dashboard.content.errorTitle}
			</h2>
			<p className="mt-2 text-muted">{t.dashboard.content.errorText}</p>
			<button
				type="button"
				onClick={onRetry}
				className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:brightness-95 focus-visible:outline-2"
			>
				{t.dashboard.content.retry}
			</button>
		</div>
	);
}

export default function DashboardContent({
	tab,
	userId,
	locale,
	t,
	active,
	onAuthFailure,
}: {
	tab: DashboardTab;
	userId: string;
	locale: Locale;
	t: ProfileTranslations;
	active: boolean;
	onAuthFailure: () => void;
}) {
	const [state, setState] = useState<PanelState>(() => {
		const cached = getDashboardTabCache(userId, tab, locale);
		return cached
			? {
					items: cached.items,
					page: cached.page,
					pageSize: cached.pageSize,
					total: cached.total,
					loading: false,
					loadingMore: false,
					error: false,
					loadMoreError: false,
				}
			: {
					items: [],
					page: 0,
					pageSize,
					total: 0,
					loading: false,
					loadingMore: false,
					error: false,
					loadMoreError: false,
				};
	});

	const requestRevision = useRef(0);
	const loadPage = useCallback(
		async (requestedPage: number, force = false) => {
			const revision = ++requestRevision.current;
			if (requestedPage === 1 && !force) {
				const cached = getDashboardTabCache(userId, tab, locale);
				if (cached) {
					setState({
						items: cached.items,
						page: cached.page,
						pageSize: cached.pageSize,
						total: cached.total,
						loading: false,
						loadingMore: false,
						error: false,
						loadMoreError: false,
					});
					return;
				}
			}

			setState((current) => ({
				...current,
				loading: requestedPage === 1,
				loadingMore: requestedPage > 1,
				error: false,
				loadMoreError: false,
			}));
			try {
				const result = await getDashboardTabPage(
					userId,
					tab,
					requestedPage,
					pageSize,
					locale,
				);
				if (revision !== requestRevision.current) return;
				setState((current) => {
					const items =
						requestedPage === 1
							? result.items
							: mergeItems(current.items, result.items);
					const next = {
						items,
						page: result.page,
						pageSize: result.pageSize,
						total: result.total,
						loading: false,
						loadingMore: false,
						error: false,
						loadMoreError: false,
					};
					setDashboardTabCache({
						userId,
						tab,
						locale,
						...next,
						fetchedAt: Date.now(),
					});
					return next;
				});
			} catch (error) {
				if (revision !== requestRevision.current) return;
				if (error instanceof UnauthenticatedError) {
					clearDashboardCache();
					onAuthFailure();
					return;
				}
				if (error instanceof ApiError || error instanceof Error) {
					setState((current) => ({
						...current,
						loading: false,
						loadingMore: false,
						error: requestedPage === 1,
						loadMoreError: requestedPage > 1,
					}));
				}
			}
		},
		[userId, tab, locale, onAuthFailure],
	);

	useEffect(() => {
		if (!active) return;
		void loadPage(1);
	}, [active, loadPage]);

	useEffect(
		() => () => {
			requestRevision.current++;
		},
		[],
	);

	if (
		(state.loading ||
			(active &&
				state.page === 0 &&
				!state.error &&
				state.items.length === 0)) &&
		state.items.length === 0
	)
		return (
			<p
				role="status"
				className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-muted"
			>
				{t.dashboard.content.loading}
			</p>
		);
	if (state.error && state.items.length === 0)
		return <DashboardError t={t} onRetry={() => void loadPage(1, true)} />;
	if (state.items.length === 0)
		return <EmptyState {...emptyState(tab, t, locale)} />;

	return (
		<div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
			{state.items.map((item) =>
				tab === "posts" ? (
					<PostCard
						key={itemKey(item)}
						post={item as DashboardPost}
						locale={locale}
						t={t}
					/>
				) : tab === "replies" ? (
					<ReplyCard
						key={itemKey(item)}
						reply={item as DashboardReply}
						locale={locale}
						t={t}
					/>
				) : (
					<BookmarkCard
						key={itemKey(item)}
						bookmark={item as DashboardBookmark}
						locale={locale}
						t={t}
					/>
				),
			)}
			{state.items.length < state.total && (
				<div className="col-span-full flex flex-col items-center gap-3">
					<button
						type="button"
						disabled={state.loadingMore}
						onClick={() => void loadPage(state.page + 1)}
						className="inline-flex min-h-11 cursor-pointer items-center rounded-leaf border-[1.5px] border-muted bg-surface px-5 font-bold text-muted hover:bg-alt focus-visible:outline-2 disabled:cursor-wait disabled:opacity-60"
					>
						{state.loadingMore
							? t.dashboard.content.loadingMore
							: t.dashboard.content.loadMore}
					</button>
					{state.loadMoreError && (
						<div
							role="alert"
							className="flex flex-wrap items-center justify-center gap-3 text-sm text-danger"
						>
							<span>{t.dashboard.content.errorText}</span>
							<button
								type="button"
								onClick={() => void loadPage(state.page + 1)}
								className="min-h-11 cursor-pointer font-bold underline focus-visible:outline-2"
							>
								{t.dashboard.content.retry}
							</button>
						</div>
					)}
				</div>
			)}
		</div>
	);
}

function emptyState(tab: DashboardTab, t: ProfileTranslations, locale: Locale) {
	if (tab === "posts")
		return {
			title: t.noPosts,
			description: t.noPostsText,
			action: t.explore,
			href: localizeHref("/universities", locale),
		};
	if (tab === "replies")
		return {
			title: t.noReplies,
			description: t.noRepliesText,
			action: t.browse,
			href: localizeHref("/universities", locale),
		};
	return {
		title: t.noBookmarks,
		description: t.noBookmarksText,
		action: t.programs,
		href: localizeHref("/universities", locale),
	};
}

function PostCard({
	post,
	locale,
	t,
}: {
	post: DashboardPost;
	locale: Locale;
	t: ProfileTranslations;
}) {
	const university = getUniversityBySlug(post.universitySlug);
	return (
		<article className="flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6">
			<div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
				<Link
					to="/{-$locale}/universities/$uni"
					params={{
						locale: locale === "en" ? "en" : undefined,
						uni: post.universitySlug,
					}}
					hash={post.id}
					className="inline-flex min-h-11 items-center font-bold hover:underline focus-visible:outline-2"
				>
					{university?.name[locale] ?? post.universitySlug}
				</Link>
				<time dateTime={post.createdAt}>
					{formatDate(post.createdAt, locale)}
				</time>
			</div>
			<h2 className="mt-3 wrap-anywhere font-display text-[25px] font-semibold leading-tight">
				{post.title}
			</h2>
			<p className="mt-3 whitespace-pre-wrap wrap-anywhere">{post.body}</p>
			<div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sage pt-3 text-sm text-muted">
				<span>
					{t.dashboard.replyCount}: {post.replyCount}
				</span>
				<span>
					{t.dashboard.score}: {post.score}
				</span>
				<span className="font-bold text-text">
					{statusLabel(post.status, t)}
				</span>
			</div>
		</article>
	);
}

function ReplyCard({
	reply,
	locale,
	t,
}: {
	reply: DashboardReply;
	locale: Locale;
	t: ProfileTranslations;
}) {
	return (
		<article className="flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6">
			<div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
				<Link
					to="/{-$locale}/universities/$uni"
					params={{
						locale: locale === "en" ? "en" : undefined,
						uni: reply.question.universitySlug,
					}}
					hash={reply.question.id}
					className="inline-flex min-h-11 items-center font-bold hover:underline focus-visible:outline-2"
				>
					{reply.question.title}
				</Link>
				<time dateTime={reply.createdAt}>
					{formatDate(reply.createdAt, locale)}
				</time>
			</div>
			<p className="mt-3 whitespace-pre-wrap wrap-anywhere">{reply.body}</p>
			<div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sage pt-3 text-sm text-muted">
				<span>
					{t.dashboard.score}: {reply.score}
				</span>
				<span className="font-bold text-text">
					{statusLabel(reply.status, t)}
				</span>
			</div>
		</article>
	);
}

function BookmarkCard({
	bookmark,
	locale,
	t,
}: {
	bookmark: DashboardBookmark;
	locale: Locale;
	t: ProfileTranslations;
}) {
	const label = t[bookmark.type];
	const card = (
		<article className="flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6">
			<div className="flex items-center justify-between gap-2 text-sm font-bold text-muted">
				<span>{label}</span>
				<time dateTime={bookmark.createdAt}>
					{formatDate(bookmark.createdAt, locale)}
				</time>
			</div>
			<h2 className="mt-3 font-display text-[25px] font-semibold leading-tight wrap-anywhere">
				{bookmark.name}
			</h2>
			<p className="mt-3 text-sm text-muted">{t.dashboard.savedAt}</p>
		</article>
	);
	if (
		bookmark.type === "program" &&
		bookmark.facultySlug &&
		bookmark.programSlug
	)
		return (
			<Link
				{...programLink(
					locale,
					bookmark.universitySlug,
					bookmark.facultySlug,
					bookmark.programSlug,
				)}
				className="block hover:underline focus-visible:outline-2"
			>
				{card}
			</Link>
		);
	return (
		<Link
			to="/{-$locale}/universities/$uni"
			params={{
				locale: locale === "en" ? "en" : undefined,
				uni: bookmark.universitySlug,
			}}
			{...(bookmark.facultySlug
				? { search: { faculty: bookmark.facultySlug }, hash: "faculty" }
				: {})}
			className="block hover:underline focus-visible:outline-2"
		>
			{card}
		</Link>
	);
}
