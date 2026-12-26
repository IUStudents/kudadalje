import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError, UnauthenticatedError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { buildLoginRedirect } from "../../lib/authRedirect";
import {
	deleteReply,
	EMPTY_AUTHOR,
	type ForumThread,
	publicRepliesOptions,
	type Reply,
	reconcileReplyDelete,
	refreshDiscussionState,
	replyDiscussionStateOptions,
	retryPublicRepliesRefresh,
	useRepliesRefreshPending,
} from "../../lib/forum/api";
import { maxReplyDepth, replyTree } from "../../lib/forum/replies";
import type { Locale } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { ConfirmationDialog, outline } from "../ui/ConfirmationDialog";
import { Icon } from "../ui/Icon";
import ForumAuthor, { type ForumCopy } from "./ForumAuthor";
import ForumQuestionForm from "./ForumQuestionForm";
import ForumThreadReply, { ReplyComposer } from "./ForumThreadReply";
import ForumVote from "./ForumVote";
import {
	QuestionActionMenu,
	QuestionDate,
	type QuestionManager,
} from "./QuestionManagement";

export function replyCount(n: number, locale: Locale, t: ForumCopy) {
	const copy = t.universityDetail.forum;
	if (!n) return copy.noReplies;
	const last = n % 10,
		teen = n % 100 >= 11 && n % 100 <= 14;
	const one = locale === "bs" ? last === 1 && !teen : n === 1;
	return formatMessage(
		one
			? copy.replyOne
			: locale === "bs" && !teen && last >= 2 && last <= 4
				? copy.replyFew
				: copy.replies,
		{ count: n },
	);
}

const linkClass =
	"inline-flex min-h-11 min-w-11 items-center gap-2 rounded-leaf px-2 text-sm font-bold text-muted hover:bg-alt focus-visible:outline-2 disabled:opacity-60";
const deleteReplyClass =
	"inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-1.5 rounded-leaf px-2 text-sm font-bold text-danger hover:bg-alt focus-visible:outline-2 disabled:opacity-60";

export default function ForumThreadCard({
	thread,
	manager,
	t,
	locale,
	targetReply,
	guest,
	viewerKey,
	authStatus,
	hydrated,
	onNoticeRemoved,
}: {
	thread: ForumThread;
	manager: QuestionManager;
	t: ForumCopy;
	locale: Locale;
	targetReply?: string | undefined;
	guest: boolean;
	viewerKey: string;
	authStatus: "loading" | "guest" | "error" | "authenticated";
	hydrated: boolean;
	onNoticeRemoved?: (id: string) => void;
}) {
	const { user, expireSession } = useAuth();
	const client = useQueryClient();
	const { forum } = t.universityDetail;
	const { id, universitySlug: uni, deletedAt, lockedAt } = thread;
	const { faculty } = useSearch({ from: "/{-$locale}/universities/$uni" });
	const location = useLocation({
		select: ({ pathname, searchStr, hash }) => ({ pathname, searchStr, hash }),
	});
	const [expanded, setExpanded] = useState(!!targetReply);
	const [focusId, setFocusId] = useState(targetReply);
	const [missing, setMissing] = useState(false);
	const [removingReply, setRemovingReply] = useState<Reply>();
	const [deletingReply, setDeletingReply] = useState(false);
	const [deleteReplyError, setDeleteReplyError] = useState<string>();
	const [refreshingReplies, setRefreshingReplies] = useState(false);
	const deletingReplyRef = useRef(false);
	const aliveRef = useRef(true);
	const prevTarget = useRef(targetReply);

	useEffect(() => {
		aliveRef.current = true;
		return () => {
			aliveRef.current = false;
		};
	}, []);

	const replying = manager.replying === id;
	const parentId = replying ? manager.parentId : undefined;
	const repliesRefreshPending = useRepliesRefreshPending(id);

	// Fetch R(id) lazily only on expansion, direct reply navigation, or nested reply.
	const list = useQuery({
		...publicRepliesOptions(id),
		enabled: hydrated && (expanded || !!parentId),
	});

	const publicItems = list.data?.items ?? [];
	const sortedReplyIds = useMemo(
		() => publicItems.map((item) => item.id).sort(),
		[publicItems],
	);

	// Fetch private reply metadata only for this open thread's loaded reply IDs.
	const replyState = useQuery({
		...replyDiscussionStateOptions(uni, id, viewerKey, sortedReplyIds),
		enabled:
			hydrated &&
			authStatus !== "loading" &&
			(expanded || !!parentId) &&
			list.isSuccess &&
			sortedReplyIds.length > 0,
		placeholderData: keepPreviousData,
	});

	const settledReplyState = replyState.isError ? undefined : replyState.data;

	const visibleReplies = useMemo<Reply[]>(() => {
		const requestedSet = settledReplyState?.requestedReplyIds;
		const liveMap = settledReplyState?.response.replies;
		const merged: Reply[] = [];
		for (const item of publicItems) {
			const live = liveMap?.[item.id];
			if (requestedSet?.has(item.id) && !live) {
				// Phase 4 presence/absence rule: omitted from live state -> deleted/hidden.
				continue;
			}
			merged.push({
				...item,
				author: live?.author ?? EMPTY_AUTHOR,
				score: live?.score ?? 0,
				viewerVote: live?.viewerVote ?? null,
				live,
			});
		}
		return merged;
	}, [publicItems, settledReplyState]);

	const replyStateSettled =
		sortedReplyIds.length === 0 ||
		authStatus === "loading" ||
		replyState.isSuccess ||
		replyState.isError;

	useEffect(() => {
		if (targetReply === prevTarget.current) return;
		prevTarget.current = targetReply;
		setFocusId(targetReply);
		setMissing(false);
		if (targetReply) setExpanded(true);
	}, [targetReply]);

	useEffect(() => {
		if (
			!expanded ||
			!focusId ||
			!list.data ||
			list.isFetching ||
			!replyStateSettled
		)
			return;
		if (parentId === focusId) {
			setFocusId(undefined);
			return;
		}
		// Cached replies mount alongside the route heading, which also takes focus.
		const frame = requestAnimationFrame(() => {
			const el = document.getElementById(`reply-${focusId}`);
			if (el && el.closest("article")?.id === id) {
				el.focus({ preventScroll: true });
				el.scrollIntoView({ block: "start" });
				setMissing(false);
			} else setMissing(true);
			setFocusId(undefined);
		});
		return () => cancelAnimationFrame(frame);
	}, [
		id,
		expanded,
		focusId,
		list.data,
		list.isFetching,
		replyStateSettled,
		parentId,
	]);

	const closed = !!lockedAt || !!deletedAt;
	const missingParent =
		!!parentId &&
		!!list.data &&
		replyStateSettled &&
		!visibleReplies.some((r) => r.id === parentId && r.depth < maxReplyDepth);

	const composer = replying && !closed && (
		<ReplyComposer
			thread={thread}
			manager={manager}
			viewerKey={viewerKey}
			unavailable={missingParent}
			t={t}
			posted={(replyId) => {
				setExpanded(true);
				setFocusId(replyId);
			}}
		/>
	);

	function returnFocusAfterReplyDelete(
		deletedReply: Reply,
		remaining: Reply[],
		removedClosedNotice: boolean,
	) {
		if (removedClosedNotice) {
			onNoticeRemoved?.(id);
			return;
		}
		requestAnimationFrame(() => {
			if (remaining.length > 0) {
				const sameParent = remaining.find(
					(r) => r.parentId === deletedReply.parentId,
				);
				const child = remaining.find((r) => r.parentId === deletedReply.id);
				const parent = deletedReply.parentId
					? remaining.find((r) => r.id === deletedReply.parentId)
					: undefined;
				const next = sameParent ?? child ?? parent ?? remaining[0];
				if (next) {
					const el = document.getElementById(`reply-${next.id}`);
					el?.focus({ preventScroll: true });
					el?.scrollIntoView({ block: "nearest" });
				}
			} else {
				const heading = document
					.getElementById(id)
					?.querySelector<HTMLElement>("h3");
				heading?.focus({ preventScroll: true });
				heading?.scrollIntoView({ block: "nearest" });
			}
		});
	}

	async function confirmDeleteReply(target: Reply) {
		if (deletingReplyRef.current || !manager.canWrite || !user) return;
		deletingReplyRef.current = true;
		setDeletingReply(true);
		setDeleteReplyError(undefined);
		const remaining = visibleReplies.filter((r) => r.id !== target.id);
		const removedClosedNotice = !!deletedAt && remaining.length === 0;
		try {
			const result = await deleteReply(target.id);
			if (!aliveRef.current) return;
			await reconcileReplyDelete(
				client,
				user.id,
				uni,
				result.data,
				result.cacheRefreshPending,
			);
			if (!aliveRef.current) return;
			if (parentId === target.id) {
				manager.finishReply();
			}
			setRemovingReply(undefined);
			manager.setMessage(
				result.cacheRefreshPending
					? forum.replyDeletedRefreshPending
					: forum.replyDeleted,
			);
			returnFocusAfterReplyDelete(target, remaining, removedClosedNotice);
		} catch (error) {
			if (!aliveRef.current) return;
			if (error instanceof UnauthenticatedError) {
				setRemovingReply(undefined);
				expireSession();
				return;
			}
			if (error instanceof ApiError && [403, 404, 409].includes(error.status)) {
				refreshDiscussionState(client, user.id, uni, id);
				setDeleteReplyError(
					error.status === 404
						? forum.replyUnavailable
						: forum.deleteReplyError,
				);
			} else {
				setDeleteReplyError(forum.deleteReplyError);
			}
		} finally {
			deletingReplyRef.current = false;
			if (aliveRef.current) setDeletingReply(false);
		}
	}

	async function handleRefreshReplies() {
		if (refreshingReplies) return;
		setRefreshingReplies(true);
		try {
			await retryPublicRepliesRefresh(client, uni, id, viewerKey);
		} finally {
			if (aliveRef.current) setRefreshingReplies(false);
		}
	}

	function replyAction(parent?: Reply) {
		if (closed || (parent && parent.depth >= maxReplyDepth)) return null;
		if (guest) {
			if (parent ? !parent.live : !thread.live) return null;
			const redirect = buildLoginRedirect(location, {
				search: { faculty, question: id },
				hash: parent ? `reply-${parent.id}` : id,
			});
			return (
				<Link
					className={linkClass}
					to="/{-$locale}/login"
					params={{ locale: locale === "en" ? "en" : undefined }}
					search={redirect ? { redirect } : {}}
					state={{
						forumIntent: { uni, faculty, question: id, parentId: parent?.id },
					}}
				>
					{forum.signInReply}
				</Link>
			);
		}
		const allowed = parent ? parent.live?.canReply : thread.live?.canReply;
		if (!manager.account || !allowed || (replying && parentId === parent?.id))
			return null;
		return (
			<button
				type="button"
				data-action="reply"
				className={linkClass}
				disabled={manager.pending || deletingReply}
				onClick={() => manager.request({ reply: id, parentId: parent?.id })}
			>
				<span aria-hidden="true">↩</span>
				{forum.reply}
			</button>
		);
	}

	function deleteReplyAction(reply: Reply) {
		// Gate reply deletion strictly on live canDelete — never hide solely
		// because the parent question is locked or author-deleted.
		if (!manager.account || !reply.live?.canDelete) return null;
		return (
			<button
				type="button"
				data-action="delete-reply"
				aria-label={forum.deleteReplyLabel}
				className={deleteReplyClass}
				disabled={manager.pending || deletingReply || !!manager.editor}
				onClick={() => {
					setDeleteReplyError(undefined);
					manager.setMessage("");
					setRemovingReply(reply);
				}}
			>
				<Icon name="trash" className="size-4" />
				{forum.deleteReply}
			</button>
		);
	}

	function votes(reply?: Reply) {
		return (
			<div className="ml-auto flex max-w-full flex-col items-end gap-1 text-right">
				<ForumVote
					thread={thread}
					reply={reply}
					guest={guest}
					faculty={faculty}
					locale={locale}
					copy={forum.vote}
				/>
			</div>
		);
	}

	function renderReply(reply: Reply) {
		const editing = parentId === reply.id && !missingParent;
		return (
			<>
				<p className="mt-2 whitespace-pre-wrap text-text">{reply.body}</p>
				<div className="mt-3 flex flex-wrap items-center gap-2 border-t border-sage pt-2 text-sm font-bold text-muted">
					{!editing && replyAction(reply)}
					{deleteReplyAction(reply)}
					{votes(reply)}
				</div>
				{editing && composer}
			</>
		);
	}

	const canManageQuestion =
		!closed &&
		!!manager.account &&
		(!!thread.live?.canEdit || !!thread.live?.canDelete);

	const displayedReplyLabel =
		expanded && list.data
			? replyCount(visibleReplies.length, locale, t)
			: thread.replyCount !== null
				? replyCount(thread.replyCount, locale, t)
				: forum.showReplies;

	return (
		<article
			id={id}
			className="scroll-mt-28 wrap-anywhere rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-7"
		>
			{removingReply && (
				<ConfirmationDialog
					dismiss={forum.question.cancel}
					onClose={() => {
						const targetIdToFocus = removingReply.id;
						setRemovingReply(undefined);
						setDeleteReplyError(undefined);
						requestAnimationFrame(() => {
							document
								.getElementById(`reply-${targetIdToFocus}`)
								?.querySelector<HTMLElement>('[data-action="delete-reply"]')
								?.focus({ preventScroll: true });
						});
					}}
					options={{
						title: forum.deleteReplyTitle,
						body: forum.deleteReplyBody,
						destructive: true,
						confirm: deletingReply
							? forum.question.deleting
							: forum.confirmDeleteReply,
						busy: deletingReply,
						keepOpen: true,
						error: deleteReplyError,
						onConfirm: () => void confirmDeleteReply(removingReply),
					}}
				/>
			)}
			{!deletedAt && (
				<div className="flex flex-wrap items-center gap-x-3 text-sm font-bold text-muted">
					{thread.live && (
						<ForumAuthor
							author={thread.live.author}
							question={id}
							uni={uni}
							t={t}
							locale={locale}
						/>
					)}
					<span className="ml-auto text-right">
						<QuestionDate
							date={thread.createdAt}
							updatedAt={thread.editedAt}
							locale={locale}
							copy={manager.copy}
						/>
					</span>
				</div>
			)}
			{manager.editing?.id === id && !closed ? (
				<ForumQuestionForm
					slug={uni}
					question={manager.editing}
					locale={locale}
					t={t}
					{...manager.form}
				/>
			) : (
				<>
					<div className="mt-2 flex items-start justify-between gap-3">
						<h3
							tabIndex={-1}
							className="scroll-mt-28 font-display text-[23px] leading-tight font-semibold text-text focus-visible:outline-2 lg:text-[28px]"
						>
							{deletedAt ? forum.deleted : thread.title}
						</h3>
						{canManageQuestion && (
							<QuestionActionMenu
								question={thread}
								manager={manager}
								canEdit={!!thread.live?.canEdit}
								canDelete={!!thread.live?.canDelete}
							/>
						)}
					</div>
					{!deletedAt && thread.body && (
						<p className="mt-3 whitespace-pre-wrap text-text">{thread.body}</p>
					)}
					{(deletedAt || lockedAt) && (
						<p className="mt-3 text-muted">{forum.closed}</p>
					)}
				</>
			)}
			<div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sage pt-2 text-sm font-bold text-muted">
				<div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
					<button
						type="button"
						className={linkClass}
						disabled={!!parentId}
						aria-expanded={expanded}
						aria-controls={`replies-${id}`}
						onClick={() => setExpanded(!expanded)}
					>
						<span aria-hidden="true">{expanded ? "▴" : "▾"}</span>
						{displayedReplyLabel}
					</button>
					{replyAction()}
				</div>
				{votes()}
			</div>
			{(!parentId || missingParent) && composer}
			<div id={`replies-${id}`} hidden={!expanded}>
				{expanded &&
					(list.isPending ? (
						<p role="status" className="mt-3 text-sm text-muted">
							{forum.loading}
						</p>
					) : !list.data ? (
						<p role="alert" className="mt-3 text-sm text-danger">
							{forum.loadError}{" "}
							<button
								type="button"
								className={linkClass}
								onClick={() => void list.refetch()}
							>
								{forum.retry}
							</button>
						</p>
					) : (
						<>
							{repliesRefreshPending && (
								<div
									role="status"
									className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-leaf border border-sage bg-bg px-3 py-2 text-sm text-text"
								>
									<span>{forum.refreshPending}</span>
									<button
										type="button"
										className={outline}
										disabled={refreshingReplies}
										onClick={() => void handleRefreshReplies()}
									>
										{forum.refreshNow}
									</button>
								</div>
							)}
							{replyState.isError && (
								<div
									role="alert"
									className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-leaf border border-danger bg-bg px-3 py-2 text-sm text-danger"
								>
									<span>{forum.stateError}</span>
									<button
										type="button"
										className={outline}
										disabled={replyState.isFetching}
										onClick={() => void replyState.refetch()}
									>
										{forum.retry}
									</button>
								</div>
							)}
							{missing && (
								<p role="status" className="mt-3 text-sm text-muted">
									{forum.parentUnavailable}
								</p>
							)}
							{visibleReplies.length === 0 ? (
								<p className="mt-3 text-sm text-muted">{forum.noReplies}</p>
							) : (
								<ul className="mt-4 pl-2 sm:pl-6">
									{replyTree(visibleReplies).map((node) => (
										<ForumThreadReply
											key={node.reply.id}
											uni={uni}
											node={node}
											renderReply={renderReply}
											t={t}
											locale={locale}
										/>
									))}
								</ul>
							)}
						</>
					))}
			</div>
		</article>
	);
}
