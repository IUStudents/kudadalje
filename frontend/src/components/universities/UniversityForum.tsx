import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import {
	Link,
	useHydrated,
	useLocation,
	useNavigate,
	useSearch,
} from "@tanstack/react-router";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { ApiError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { buildLoginRedirect } from "../../lib/authRedirect";
import {
	type ForumThread,
	feedDiscussionStateOptions,
	publicFeedOptions,
	type Question,
	questionOptions,
	retryPublicFeedRefresh,
	useFeedRefreshPending,
} from "../../lib/forum/api";
import { isForumId } from "../../lib/forum/intent";
import type { Locale } from "../../lib/locale";
import { PublicApiNotFoundError } from "../../lib/publicApi";
import { formatMessage } from "../../lib/quiz/format";
import { outline } from "../ui/ConfirmationDialog";
import Container from "../ui/Container";
import { submitButton } from "../ui/FormField";
import type { ForumCopy } from "./ForumAuthor";
import ForumQuestionForm from "./ForumQuestionForm";
import ForumThreadCard from "./ForumThreadCard";
import { useQuestionManager } from "./QuestionManagement";

type Props = { slug: string; uniName: string; locale: Locale; t: ForumCopy };
const PAGE_SIZE = 20;
const action = `${submitButton} inline-flex items-center justify-center text-center lg:w-auto lg:shrink-0`;

function compareThreadOrder(a: ForumThread, b: ForumThread): number {
	const timeDiff = Date.parse(b.createdAt) - Date.parse(a.createdAt);
	if (timeDiff !== 0 && !Number.isNaN(timeDiff)) return timeDiff;
	if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
	return a.id === b.id ? 0 : a.id < b.id ? 1 : -1;
}

function fallbackQuestionToThread(
	extra: Question,
	viewerId?: string,
): ForumThread {
	if (extra.deletedAt) {
		return {
			id: extra.id,
			universitySlug: extra.universitySlug,
			createdAt: extra.createdAt,
			title: "",
			body: "",
			revision: extra.revision,
			editedAt: null,
			deletedAt: extra.deletedAt,
			lockedAt: extra.lockedAt ?? extra.deletedAt,
			replyCount: extra.replyCount,
			notice: {
				id: extra.id,
				createdAt: extra.createdAt,
				deletedAt: extra.deletedAt,
				replyCount: extra.replyCount,
			},
		};
	}
	const open = extra.lockedAt === null;
	const isOwner = !!viewerId && extra.author.id === viewerId;
	return {
		id: extra.id,
		universitySlug: extra.universitySlug,
		createdAt: extra.createdAt,
		title: extra.title,
		body: extra.body,
		revision: extra.revision,
		editedAt: extra.editedAt,
		deletedAt: null,
		lockedAt: extra.lockedAt,
		replyCount: extra.replyCount,
		live: {
			revision: extra.revision,
			editedAt: extra.editedAt,
			author: extra.author,
			score: extra.score,
			viewerVote: extra.viewerVote,
			replyCount: extra.replyCount,
			lastActivityAt: extra.lastActivityAt,
			lockedAt: extra.lockedAt,
			pinnedAt: extra.pinnedAt,
			canEdit: open && isOwner,
			canDelete: open && isOwner,
			canReply: open && !!viewerId,
			canVote: !!viewerId && open && !isOwner,
		},
	};
}

export default function UniversityForum(props: Props) {
	const { status, user } = useAuth();
	// Only reset local state on real viewer transitions (login/logout/switch),
	// never on initial loading -> settled auth so public F(slug) is not refetched.
	const [viewerTrack, setViewerTrack] = useState<{
		owner: string | null | undefined;
		epoch: number;
	}>({ owner: undefined, epoch: 0 });
	if (status !== "loading") {
		const nextOwner = user?.id ?? null;
		if (viewerTrack.owner === undefined) {
			setViewerTrack({ owner: nextOwner, epoch: viewerTrack.epoch });
		} else if (viewerTrack.owner !== nextOwner) {
			setViewerTrack({ owner: nextOwner, epoch: viewerTrack.epoch + 1 });
		}
	}
	return <Forum key={`${props.slug}:${viewerTrack.epoch}`} {...props} />;
}

function Forum({ slug, uniName, locale, t }: Props) {
	const { user, status, verified, refreshSession } = useAuth();
	const client = useQueryClient();
	const hydrated = useHydrated();
	const { forum } = t.universityDetail;
	const { faculty, question } = useSearch({
		from: "/{-$locale}/universities/$uni",
	});
	const { pathname, hash, state, searchStr } = useLocation();
	const signInRedirect = buildLoginRedirect(
		{ pathname, searchStr, hash },
		{ search: { faculty }, hash: "forum" },
	);
	const navigate = useNavigate();
	const guest = status === "guest" && verified;
	const viewerKey =
		status === "authenticated"
			? user.id
			: status === "guest"
				? "guest"
				: "session-error";

	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
	const [refreshingFeed, setRefreshingFeed] = useState(false);
	const feedRefreshPending = useFeedRefreshPending(slug);

	// Public content loads immediately after hydration without waiting for /api/auth/me.
	const feed = useQuery({
		...publicFeedOptions(slug),
		enabled: hydrated,
	});
	const feedItems = feed.data?.items ?? [];

	const reply = hash.startsWith("reply-") ? hash.slice(6) : undefined;
	const id = isForumId(hash) ? hash : question;

	const feedTargetIndex = useMemo(
		() => (id ? feedItems.findIndex((item) => item.id === id) : -1),
		[feedItems, id],
	);
	const effectiveRevealCount =
		feedTargetIndex >= 0
			? Math.max(visibleCount, feedTargetIndex + 1)
			: visibleCount;

	// Request private live state ONLY for currently revealed items.
	const requestedQuestionIds = useMemo(
		() =>
			feedItems
				.slice(0, effectiveRevealCount)
				.map((item) => item.id)
				.sort(),
		[feedItems, effectiveRevealCount],
	);

	const feedState = useQuery({
		...feedDiscussionStateOptions(slug, viewerKey, requestedQuestionIds),
		enabled: hydrated && status !== "loading" && feed.isSuccess,
		placeholderData: keepPreviousData,
	});

	// Never display stale permissions on state failure.
	const settledState = feedState.isError ? undefined : feedState.data;

	const mergedThreads = useMemo<ForumThread[]>(() => {
		const notices = settledState?.response.notices ?? [];
		const noticeById = new Map(notices.map((notice) => [notice.id, notice]));
		const requestedSet = settledState?.requestedQuestionIds;
		const liveMap = settledState?.response.questions;
		const seen = new Set<string>();
		const list: ForumThread[] = [];

		for (const item of feedItems) {
			seen.add(item.id);
			const notice = noticeById.get(item.id);
			if (notice) {
				// Suppress stale title/body from F when live state reports a closed notice.
				list.push({
					id: notice.id,
					universitySlug: slug,
					createdAt: notice.createdAt,
					title: "",
					body: "",
					revision: item.revision,
					editedAt: null,
					deletedAt: notice.deletedAt,
					lockedAt: notice.deletedAt,
					replyCount: notice.replyCount,
					notice,
				});
				continue;
			}
			// Phase 4 presence/absence rule: only hide IDs that were explicitly
			// requested in discussion-state and omitted from both questions and notices.
			const live = liveMap?.[item.id];
			if (requestedSet?.has(item.id) && !live) {
				continue;
			}
			list.push({
				id: item.id,
				universitySlug: slug,
				createdAt: item.createdAt,
				title: item.title,
				body: item.body,
				revision: live?.revision ?? item.revision,
				editedAt: live ? live.editedAt : item.editedAt,
				deletedAt: null,
				lockedAt: live?.lockedAt ?? null,
				replyCount: live ? live.replyCount : null,
				live,
			});
		}

		for (const notice of notices) {
			if (seen.has(notice.id)) continue;
			list.push({
				id: notice.id,
				universitySlug: slug,
				createdAt: notice.createdAt,
				title: "",
				body: "",
				revision: 1,
				editedAt: null,
				deletedAt: notice.deletedAt,
				lockedAt: notice.deletedAt,
				replyCount: notice.replyCount,
				notice,
			});
		}

		list.sort(compareThreadOrder);
		return list;
	}, [feedItems, settledState, slug]);

	const mergedTargetIndex = useMemo(
		() => (id ? mergedThreads.findIndex((item) => item.id === id) : -1),
		[mergedThreads, id],
	);
	const mergedHasTarget = mergedTargetIndex >= 0;
	const stateSettled =
		status !== "loading" && (feedState.isSuccess || feedState.isError);

	// Exceptional private single-question fallback only when a direct link target
	// is missing from both F(slug) and live notices. Never used per card.
	const individual = useQuery({
		...questionOptions(id ?? "", viewerKey),
		enabled: !!id && feed.isSuccess && stateSettled && !mergedHasTarget,
	});
	const extra = individual.data;

	const sliceLimit =
		mergedTargetIndex >= 0
			? Math.max(visibleCount, mergedTargetIndex + 1)
			: visibleCount;
	const visibleThreads = mergedThreads.slice(0, sliceLimit);
	const threads = [...visibleThreads];
	if (
		id &&
		!mergedHasTarget &&
		extra?.id === id &&
		extra.universitySlug === slug &&
		!individual.isError &&
		(!extra.deletedAt || extra.replyCount > 0)
	) {
		threads.unshift(fallbackQuestionToThread(extra, user?.id));
	}

	const hasMore = visibleThreads.length < mergedThreads.length;
	const target = threads.find((q) => q.id === id);

	const manager = useQuestionManager(threads, forum.question, (deleted) => {
		if (deleted === id)
			void navigate({
				to: "/{-$locale}/universities/$uni",
				params: { uni: slug, locale: locale === "en" ? "en" : undefined },
				search: { faculty },
				hash: "forum",
				replace: true,
				resetScroll: false,
				hashScrollIntoView: false,
			});
	});
	const { setMessage } = manager;
	const handled = useRef("");
	const invalid =
		hash.startsWith("question-") ||
		(!question && new URLSearchParams(searchStr).has("question")) ||
		(reply !== undefined && (!isForumId(reply) || !question));
	const lookupError =
		!!id &&
		!target &&
		individual.isError &&
		!(individual.error instanceof ApiError && individual.error.status === 404);
	const missing =
		!!id &&
		!target &&
		stateSettled &&
		!lookupError &&
		!individual.isPending &&
		!individual.isFetching;
	const targetId = target?.id;

	useEffect(() => {
		if (!feed.isSuccess || !hydrated) return;
		if (id && !targetId && !stateSettled) return;
		const key = `${hash}/${question ?? ""}`;
		if (handled.current === key) return;
		if (invalid || missing) {
			setMessage(forum.question.unavailable);
			document.getElementById("forum")?.scrollIntoView({ block: "start" });
		} else if (targetId) {
			if (!reply) {
				const article = document.getElementById(targetId);
				article?.scrollIntoView({ block: "start" });
				requestAnimationFrame(() => {
					const el = document.getElementById(targetId);
					el?.scrollIntoView({ block: "start" });
					el?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
				});
			}
		} else if (id) return;
		handled.current = key;
	}, [
		feed.isSuccess,
		hydrated,
		stateSettled,
		invalid,
		missing,
		hash,
		question,
		forum.question.unavailable,
		setMessage,
		id,
		targetId,
		reply,
	]);

	const open = useEffectEvent((value: string, parentId?: string) =>
		manager.request(value === "forum" ? "create" : { reply: value, parentId }),
	);
	const consumed = useRef(false);
	useEffect(() => {
		const intent = state.openComposer;
		if (!intent || !manager.canWrite || !feed.isSuccess || consumed.current)
			return;
		if (intent !== "forum") {
			if (!stateSettled) return;
			if (!targetId && !missing) return;
		}
		consumed.current = true;
		if (intent === "forum") open(intent);
		else if (
			targetId &&
			!target?.lockedAt &&
			!target?.deletedAt &&
			target?.live?.canReply &&
			intent === hash &&
			!invalid
		)
			open(targetId, reply);
		else setMessage(forum.question.unavailable);
		void navigate({
			to: "/{-$locale}/universities/$uni",
			params: { uni: slug, locale: locale === "en" ? "en" : undefined },
			search: true,
			hash: true,
			state: {},
			replace: true,
			resetScroll: false,
			hashScrollIntoView: false,
		});
	}, [
		state.openComposer,
		hash,
		invalid,
		reply,
		manager.canWrite,
		feed.isSuccess,
		stateSettled,
		targetId,
		missing,
		target?.lockedAt,
		target?.deletedAt,
		target?.live?.canReply,
		forum.question.unavailable,
		setMessage,
		navigate,
		slug,
		locale,
	]);

	const unavailable = feed.error instanceof PublicApiNotFoundError;

	function handleNoticeRemoved(removedId: string) {
		const index = threads.findIndex((t) => t.id === removedId);
		const neighbor = threads[index + 1] ?? threads[index - 1];
		requestAnimationFrame(() => {
			if (neighbor) {
				const article = document.getElementById(neighbor.id);
				article
					?.querySelector<HTMLElement>("h3")
					?.focus({ preventScroll: true });
			} else {
				document
					.getElementById("forum-heading")
					?.focus({ preventScroll: true });
			}
		});
		if (removedId === id) {
			void navigate({
				to: "/{-$locale}/universities/$uni",
				params: { uni: slug, locale: locale === "en" ? "en" : undefined },
				search: { faculty },
				hash: "forum",
				replace: true,
				resetScroll: false,
				hashScrollIntoView: false,
			});
		}
	}

	async function handleRefreshFeed() {
		if (refreshingFeed) return;
		setRefreshingFeed(true);
		try {
			await retryPublicFeedRefresh(client, slug, viewerKey);
		} finally {
			setRefreshingFeed(false);
		}
	}

	return (
		<section
			id="forum"
			aria-labelledby="forum-heading"
			className="scroll-mt-24 mt-16 grow bg-forum-bg py-12 lg:py-16"
		>
			<Container>
				<div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
					<div>
						<h2
							id="forum-heading"
							tabIndex={-1}
							className="font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[40px] lg:leading-[47px]"
						>
							{formatMessage(forum.heading, { university: uniName })}
						</h2>
						<p className="mt-3 font-sans text-base text-muted lg:text-lg">
							{forum.intro}
						</p>
					</div>
					{!unavailable &&
						(!hydrated || guest ? (
							<Link
								to="/{-$locale}/login"
								params={{ locale: locale === "en" ? "en" : undefined }}
								search={signInRedirect ? { redirect: signInRedirect } : {}}
								state={{ forumIntent: { uni: slug, faculty } }}
								className={action}
							>
								{forum.signIn}
							</Link>
						) : status === "error" ? (
							<button
								type="button"
								className={outline}
								onClick={() => void refreshSession()}
							>
								{forum.retry}
							</button>
						) : (
							manager.account &&
							feed.data &&
							manager.editor !== "create" && (
								<button
									type="button"
									disabled={manager.pending}
									className={action}
									ref={(node) => {
										manager.start.current = node;
									}}
									onClick={() => manager.request("create")}
								>
									{forum.question.ask}
								</button>
							)
						))}
				</div>
				{manager.editor === "create" && (
					<ForumQuestionForm
						slug={slug}
						locale={locale}
						t={t}
						{...manager.form}
					/>
				)}
				{manager.dialog}
				<p
					id="question-status"
					role="status"
					className="scroll-mt-28 font-bold text-text not-empty:mt-5"
				>
					{manager.message}
				</p>
				{feedRefreshPending && (
					<div
						role="status"
						className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-leaf border border-sage bg-surface px-4 py-3 text-sm text-text"
					>
						<span>{forum.refreshPending}</span>
						<button
							type="button"
							className={outline}
							disabled={refreshingFeed}
							onClick={() => void handleRefreshFeed()}
						>
							{forum.refreshNow}
						</button>
					</div>
				)}
				{feed.isSuccess && feedState.isError && (
					<div
						role="alert"
						className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-leaf border border-danger bg-surface px-4 py-3 text-sm text-danger"
					>
						<span>{forum.stateError}</span>
						<button
							type="button"
							className={outline}
							disabled={feedState.isFetching}
							onClick={() => void feedState.refetch()}
						>
							{forum.retry}
						</button>
					</div>
				)}
				<div className="mt-8 flex flex-col gap-6 lg:mt-10">
					{unavailable ? (
						<p role="status">{forum.unavailable}</p>
					) : (
						<>
							{feed.isPending && (
								<div
									role="status"
									className="rounded-campus bg-surface p-8 motion-safe:animate-pulse"
								>
									{forum.loading}
								</div>
							)}
							{lookupError && (
								<div role="alert">
									{forum.loadError}{" "}
									<button
										className={outline}
										type="button"
										onClick={() => void individual.refetch()}
									>
										{forum.retry}
									</button>
								</div>
							)}
							{feed.isError && (
								<div role="alert">
									{forum.loadError}{" "}
									<button
										className={outline}
										type="button"
										onClick={() => void feed.refetch()}
									>
										{forum.retry}
									</button>
								</div>
							)}
							{feed.isSuccess && !threads.length && (
								<div className="rounded-campus border-[1.5px] border-sage bg-surface p-8 text-center">
									<h3 className="font-display text-2xl font-semibold">
										{forum.empty.heading}
									</h3>
									<p className="mt-2 text-muted">{forum.empty.body}</p>
								</div>
							)}
							{threads.map((thread) => (
								<ForumThreadCard
									key={thread.id}
									thread={thread}
									guest={guest}
									viewerKey={viewerKey}
									authStatus={status}
									hydrated={hydrated}
									manager={manager}
									locale={locale}
									t={t}
									targetReply={
										thread.id === targetId && isForumId(reply)
											? reply
											: undefined
									}
									onNoticeRemoved={handleNoticeRemoved}
								/>
							))}
							{hasMore && (
								<button
									type="button"
									className={`${outline} self-center`}
									onClick={() =>
										setVisibleCount(
											(n) => Math.max(n, threads.length) + PAGE_SIZE,
										)
									}
								>
									{forum.more}
								</button>
							)}
						</>
					)}
				</div>
			</Container>
		</section>
	);
}
