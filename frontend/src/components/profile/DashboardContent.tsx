import type {
	InfiniteData,
	UseInfiniteQueryResult,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { localizeHref } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import {
	type DashboardBookmark,
	type DashboardPost,
	type DashboardReply,
	type DashboardTab,
	type DashboardTabItem,
	type DashboardTabPage,
	UnauthenticatedError,
} from "../../lib/api";
import { dashboardBookmarkTarget } from "../../lib/bookmarkTarget";
import type { Locale, Translations } from "../../lib/locale";
import type { DashboardBookmarksBranch } from "../../lib/useDashboardBookmarks";
import ForumQuestionForm from "../universities/ForumQuestionForm";
import {
	QuestionActions,
	QuestionDate,
	type QuestionManager,
	useQuestionManager,
} from "../universities/QuestionManagement";
import EmptyState from "./EmptyState";
import ProfileBookmarks from "./ProfileBookmarks";

type ProfileTranslations = Translations<"profile">["profile"];
type DashboardQuery = UseInfiniteQueryResult<InfiniteData<DashboardTabPage>>;

export function itemKey(item: DashboardTabItem) {
	return "type" in item ? `${item.type}:${item.id}` : item.id;
}

export function mergeItems(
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

export function formatDate(value: string, locale: Locale) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	const parts = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "bs-BA", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	}).formatToParts(date);
	const day = parts.find((part) => part.type === "day")?.value;
	const month = parts.find((part) => part.type === "month")?.value;
	const year = parts.find((part) => part.type === "year")?.value;
	if (!day || !month || !year) return value;
	return `${day}.${month}.${year}`;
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
	locale,
	t,
	query,
	onAuthFailure,
	universityDetail,
	bookmarkBranch,
}: {
	tab: DashboardTab;
	locale: Locale;
	t: ProfileTranslations;
	query: DashboardQuery;
	universityDetail: Translations<"universityDetail">["universityDetail"];
	onAuthFailure: () => void;
	bookmarkBranch?: DashboardBookmarksBranch;
}) {
	const items =
		query.data?.pages.reduce<DashboardTabItem[]>(
			(existing, page) => mergeItems(existing, page.items),
			[],
		) ?? [];

	const manager = useQuestionManager(items, universityDetail.forum.question);
	useEffect(() => {
		if (query.error instanceof UnauthenticatedError) onAuthFailure();
	}, [onAuthFailure, query.error]);

	if (query.isPending && items.length === 0)
		return (
			<p
				role="status"
				className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-muted"
			>
				{t.dashboard.content.loading}
			</p>
		);
	if (
		query.isError &&
		!(query.error instanceof UnauthenticatedError) &&
		items.length === 0
	)
		return <DashboardError t={t} onRetry={() => void query.refetch()} />;
	if (tab === "bookmarks" && bookmarkBranch) {
		const cards = bookmarkBranch.items.map((bookmark) => {
			const key = itemKey(bookmark);
			const target = dashboardBookmarkTarget(bookmark);
			return {
				key,
				kind: t[bookmark.type],
				name: bookmark.name,
				href: bookmarkHref(bookmark, locale),
				meta: `${t.dashboard.savedAt} · ${formatDate(bookmark.createdAt, locale)}`,
				removable: !!target,
				pending: bookmarkBranch.pendingKeys.has(key),
			};
		});
		return (
			<ProfileBookmarks
				items={cards}
				emptyTitle={t.noBookmarks}
				emptyDescription={t.noBookmarksText}
				emptyAction={t.programs}
				emptyHref={localizeHref("/universities", locale)}
				removedId={bookmarkBranch.removedId}
				feedbackMessage={bookmarkBranch.message}
				removedMessage={t.removed}
				undoLabel={t.undo}
				undoPending={bookmarkBranch.undoPending}
				loadMoreLabel={t.dashboard.content.loadMore}
				loadingMoreLabel={t.dashboard.content.loadingMore}
				loadMoreError={t.dashboard.content.errorText}
				retryLabel={t.dashboard.content.retry}
				hasNextPage={bookmarkBranch.hasNextPage}
				isLoadingMore={bookmarkBranch.isLoadingMore}
				loadMoreFailed={bookmarkBranch.loadMoreError}
				onRemove={bookmarkBranch.onRemove}
				onUndo={bookmarkBranch.onUndo}
				onLoadMore={bookmarkBranch.onLoadMore}
			/>
		);
	}
	if (items.length === 0)
		return (
			<>
				<p role="status">{manager.message}</p>
				<EmptyState {...emptyState(tab, t, locale)} />
			</>
		);

	return (
		<div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
			{manager.dialog}
			<p className="col-span-full empty:hidden" role="status">
				{manager.message}
			</p>
			{items.map((item) =>
				tab === "posts" ? (
					<PostCard
						manager={manager}
						universityDetail={universityDetail}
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
				) : null,
			)}
			{(query.hasNextPage || query.isFetchNextPageError) && (
				<div className="col-span-full flex flex-col items-center gap-3">
					<button
						type="button"
						disabled={query.isFetching}
						onClick={() => void query.fetchNextPage()}
						className="inline-flex min-h-11 cursor-pointer items-center rounded-leaf border-[1.5px] border-muted bg-surface px-5 font-bold text-muted hover:bg-alt focus-visible:outline-2 disabled:cursor-wait disabled:opacity-60"
					>
						{query.isFetchingNextPage
							? t.dashboard.content.loadingMore
							: t.dashboard.content.loadMore}
					</button>
					{query.isFetchNextPageError && (
						<div
							role="alert"
							className="flex flex-wrap items-center justify-center gap-3 text-sm text-danger"
						>
							<span>{t.dashboard.content.errorText}</span>
							<button
								type="button"
								disabled={query.isFetching}
								onClick={() => void query.fetchNextPage()}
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
	manager,
	universityDetail,
	post,
	locale,
	t,
}: {
	post: DashboardPost;
	manager: QuestionManager;
	universityDetail: Translations<"universityDetail">["universityDetail"];
	locale: Locale;
	t: ProfileTranslations;
}) {
	const university = getUniversityBySlug(post.universitySlug);
	return (
		<article
			id={post.id}
			className="flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6"
		>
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
				<QuestionDate
					date={post.createdAt}
					updatedAt={post.editedAt}
					locale={locale}
					copy={manager.copy}
				/>
			</div>
			{manager.editing?.id === post.id ? (
				<ForumQuestionForm
					slug={post.universitySlug}
					locale={locale}
					question={manager.editing}
					t={{ profile: t, universityDetail }}
					{...manager.form}
				/>
			) : (
				<>
					{" "}
					<h2
						tabIndex={-1}
						className="mt-3 wrap-anywhere font-display text-[25px] font-semibold leading-tight"
					>
						{post.title}
					</h2>
					<p className="mt-3 whitespace-pre-wrap wrap-anywhere">{post.body}</p>
				</>
			)}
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
				{post.status === "visible" && !post.lockedAt && (
					<QuestionActions question={post} manager={manager} />
				)}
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
					search={{ question: reply.question.id }}
					hash={`reply-${reply.id}`}
					className="inline-flex min-h-11 items-center font-bold hover:underline focus-visible:outline-2"
				>
					{reply.question.deletedAt ? t.deletedQuestion : reply.question.title}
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

function bookmarkHref(bookmark: DashboardBookmark, locale: Locale) {
	if (
		bookmark.type === "program" &&
		bookmark.facultySlug &&
		bookmark.programSlug
	)
		return localizeHref(
			`/programs/${bookmark.universitySlug}/${bookmark.facultySlug}/${bookmark.programSlug}`,
			locale,
		);
	const href = localizeHref(`/universities/${bookmark.universitySlug}`, locale);
	return bookmark.facultySlug
		? `${href}?faculty=${encodeURIComponent(bookmark.facultySlug)}#faculty`
		: href;
}
