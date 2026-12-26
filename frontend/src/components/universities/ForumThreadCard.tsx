import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { buildLoginRedirect } from "../../lib/authRedirect";
import { type Question, type Reply, repliesOptions } from "../../lib/forum/api";
import { maxReplyDepth, replyTree } from "../../lib/forum/replies";
import type { Locale } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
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

export default function ForumThreadCard({
	thread,
	manager,
	t,
	locale,
	targetReply,
	guest,
}: {
	thread: Question;
	manager: QuestionManager;
	t: ForumCopy;
	locale: Locale;
	targetReply?: string | undefined;
	guest: boolean;
}) {
	const { forum } = t.universityDetail;
	const { id, universitySlug: uni, deletedAt, lockedAt } = thread;
	const { faculty } = useSearch({ from: "/{-$locale}/universities/$uni" });
	const location = useLocation({
		select: ({ pathname, searchStr, hash }) => ({ pathname, searchStr, hash }),
	});
	const [expanded, setExpanded] = useState(!!targetReply);
	const [focusId, setFocusId] = useState(targetReply);
	const [missing, setMissing] = useState(false);
	const prevTarget = useRef(targetReply);
	const replying = manager.replying === id;
	const parentId = replying ? manager.parentId : undefined;
	const list = useQuery({
		...repliesOptions(id, manager.viewerId),
		enabled: expanded || !!parentId,
	});
	useEffect(() => {
		if (targetReply === prevTarget.current) return;
		prevTarget.current = targetReply;
		setFocusId(targetReply);
		setMissing(false);
		if (targetReply) setExpanded(true);
	}, [targetReply]);
	useEffect(() => {
		if (!expanded || !focusId || !list.data || list.isFetching) return;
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
	}, [id, expanded, focusId, list.data, list.isFetching, parentId]);

	const closed = !!lockedAt || !!deletedAt;
	const missingParent =
		!!parentId &&
		!!list.data &&
		!list.data.some((r) => r.id === parentId && r.depth < maxReplyDepth);
	const composer = replying && !closed && (
		<ReplyComposer
			thread={thread}
			manager={manager}
			unavailable={missingParent}
			t={t}
			posted={(replyId) => {
				setExpanded(true);
				setFocusId(replyId);
			}}
		/>
	);

	function replyAction(parent?: Reply) {
		if (closed || (parent && parent.depth >= maxReplyDepth)) return null;
		if (guest) {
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
		if (!manager.account || (replying && parentId === parent?.id)) return null;
		return (
			<button
				type="button"
				data-action="reply"
				className={linkClass}
				disabled={manager.pending}
				onClick={() => manager.request({ reply: id, parentId: parent?.id })}
			>
				<span aria-hidden="true">↩</span>
				{forum.reply}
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
					{votes(reply)}
				</div>
				{editing && composer}
			</>
		);
	}

	return (
		<article
			id={id}
			className="scroll-mt-28 wrap-anywhere rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-7"
		>
			{!deletedAt && (
				<div className="flex flex-wrap items-center gap-x-3 text-sm font-bold text-muted">
					<ForumAuthor
						author={thread.author}
						question={id}
						uni={uni}
						t={t}
						locale={locale}
					/>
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
						{!closed && manager.account?.id === thread.author.id && (
							<QuestionActionMenu question={thread} manager={manager} />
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
					{thread.replyCount > 0 || expanded ? (
						<button
							type="button"
							className={linkClass}
							disabled={!!parentId}
							aria-expanded={expanded}
							aria-controls={`replies-${id}`}
							onClick={() => setExpanded(!expanded)}
						>
							<span aria-hidden="true">{expanded ? "▴" : "▾"}</span>
							{replyCount(
								expanded && list.data ? list.data.length : thread.replyCount,
								locale,
								t,
							)}
						</button>
					) : (
						<span>{forum.noReplies}</span>
					)}
					{replyAction()}
				</div>
				{votes()}
			</div>
			{(!parentId || missingParent) && composer}
			<div id={`replies-${id}`} hidden={!expanded}>
				{expanded &&
					(list.isPending ? (
						<p role="status">{forum.loading}</p>
					) : !list.data ? (
						<p role="alert">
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
							{missing && <p role="status">{forum.parentUnavailable}</p>}
							<ul className="mt-4 pl-2 sm:pl-6">
								{replyTree(list.data).map((node) => (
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
						</>
					))}
			</div>
		</article>
	);
}
