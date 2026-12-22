import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { localizeHref } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import { discussionDate } from "../../lib/activity";
import {
	type ActivityLoader,
	activityQuery,
	getMyPosts,
	getMyReplies,
	UnauthenticatedError,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { card } from "../ui/FormField";
import EmptyState from "./EmptyState";

export type ActivityProps = {
	userId: string;
	/** Nothing is requested until the tab is opened. */
	active: boolean;
	locale: Locale;
	t: Translations<"profile">["profile"];
};

const button =
	"inline-flex min-h-11 cursor-pointer items-center rounded-leaf border-[1.5px] border-muted bg-surface px-4 font-bold text-text hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text aria-disabled:cursor-default aria-disabled:opacity-60";

/** Paginated list shared by the dashboard tabs. Mount with `key={userId}`. */
export function ActivityList<T extends { id: string }>({
	userId,
	active,
	t,
	section,
	load,
	empty,
	children,
}: Pick<ActivityProps, "userId" | "active" | "t"> & {
	section: string;
	load: ActivityLoader<T>;
	empty: ReactNode;
	children: (item: T) => ReactNode;
}) {
	const { expireSession } = useAuth();
	const [page, setPage] = useState(1);
	const { data, error, refetch } = useQuery({
		...activityQuery(userId, section, page, load),
		enabled: active,
		placeholderData: keepPreviousData,
	});
	useEffect(() => {
		if (error instanceof UnauthenticatedError) expireSession();
	}, [error, expireSession]);

	const pages = data
		? Math.max(1, Math.ceil(data.total / data.pageSize))
		: undefined;
	// Items can disappear between requests and leave the current page empty.
	if (pages && page > pages) setPage(pages);

	if (error)
		return (
			<div role="alert" className={`${card} text-text`}>
				<p>{t.dashboard.activityError}</p>
				<button
					type="button"
					onClick={() => void refetch()}
					className={`${button} mt-4`}
				>
					{t.dashboard.retry}
				</button>
			</div>
		);
	if (!data || !pages)
		return (
			<p role="status" className="text-muted">
				{t.dashboard.activityLoading}
			</p>
		);
	if (!data.total) return empty;

	return (
		<>
			<ul className="grid gap-5 lg:grid-cols-2 lg:gap-6">
				{data.items.map((item) => (
					<li key={item.id} className={`${card} flex min-w-0 flex-col`}>
						{children(item)}
					</li>
				))}
			</ul>
			{pages > 1 && (
				<div className="mt-6 flex flex-wrap items-center justify-center gap-4">
					{/* aria-disabled keeps keyboard focus on the first and last page. */}
					<button
						type="button"
						aria-disabled={page <= 1}
						onClick={() => setPage(Math.max(1, page - 1))}
						className={button}
					>
						{t.dashboard.previous}
					</button>
					<p role="status" className="text-sm text-muted">
						{formatMessage(t.dashboard.page, { page, pages })}
					</p>
					<button
						type="button"
						aria-disabled={page >= pages}
						onClick={() => setPage(Math.min(pages, page + 1))}
						className={button}
					>
						{t.dashboard.next}
					</button>
				</div>
			)}
		</>
	);
}

function DiscussionMeta({
	slug,
	item,
	locale,
	t,
}: {
	slug: string;
	item: { createdAt: string; status: "visible" | "pending" };
	locale: Locale;
	t: ActivityProps["t"];
}) {
	const university = getUniversityBySlug(slug);
	return (
		<div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
			{university ? (
				<Link
					to="/{-$locale}/universities/$uni"
					params={{ locale: locale === "en" ? "en" : undefined, uni: slug }}
					hash="forum"
					className="inline-flex min-h-11 items-center font-bold hover:underline focus-visible:outline-2"
				>
					{university.name[locale]}
				</Link>
			) : (
				// The database can hold universities the local catalog has no page for.
				<span className="inline-flex min-h-11 items-center font-bold">
					{slug}
				</span>
			)}
			<span className="flex flex-wrap items-center gap-x-3">
				{item.status === "pending" && (
					<span className="rounded-[4px_12px] bg-alt px-3 py-1 font-bold text-text">
						{t.dashboard.pending}
					</span>
				)}
				<time dateTime={item.createdAt}>
					{discussionDate(item.createdAt, locale)}
				</time>
			</span>
		</div>
	);
}

const title =
	"wrap-anywhere font-display text-[25px] font-semibold leading-tight text-text";
const body = "mt-3 whitespace-pre-wrap wrap-anywhere text-text";

export function DashboardPosts(props: ActivityProps) {
	const { locale, t } = props;
	return (
		<ActivityList
			{...props}
			section="posts"
			load={getMyPosts}
			empty={
				<EmptyState
					title={t.noPosts}
					description={t.noPostsText}
					action={t.explore}
					href={localizeHref("/universities", locale)}
				/>
			}
		>
			{(post) => (
				<>
					<DiscussionMeta
						slug={post.universitySlug}
						item={post}
						locale={locale}
						t={t}
					/>
					<h2 className={title}>{post.title}</h2>
					<p className={body}>{post.body}</p>
					<p className="mt-auto pt-4 text-sm font-bold text-muted">
						{t.replies}: {post.replyCount}
					</p>
				</>
			)}
		</ActivityList>
	);
}

export function DashboardReplies(props: ActivityProps) {
	const { locale, t } = props;
	return (
		<ActivityList
			{...props}
			section="replies"
			load={getMyReplies}
			empty={
				<EmptyState
					title={t.noReplies}
					description={t.noRepliesText}
					action={t.explore}
					href={localizeHref("/universities", locale)}
				/>
			}
		>
			{(reply) => (
				<>
					<DiscussionMeta
						slug={reply.question.universitySlug}
						item={reply}
						locale={locale}
						t={t}
					/>
					<h2 className={title}>{reply.question.title}</h2>
					<div className="mt-4 border-t border-sage pt-3">
						<p className="text-sm font-bold text-muted">{t.yourReply}</p>
						<p className={`${body} mt-1`}>{reply.body}</p>
					</div>
				</>
			)}
		</ActivityList>
	);
}
