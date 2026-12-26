import { useQueryClient } from "@tanstack/react-query";
import {
	type FormEvent,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";
import { ApiError, UnauthenticatedError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import {
	type ForumThread,
	postReply,
	type Reply,
	reconcileReplyCreate,
	refreshDiscussionState,
	refreshThreadRepliesOnParentError,
} from "../../lib/forum/api";
import type { ReplyNode } from "../../lib/forum/replies";
import type { Locale } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { outline } from "../ui/ConfirmationDialog";
import { focus, submitButton } from "../ui/FormField";
import ForumAuthor, { type ForumCopy } from "./ForumAuthor";
import { QuestionDate, type QuestionManager } from "./QuestionManagement";

export default function ForumThreadReply({
	node,
	renderReply,
	uni,
	t,
	locale,
}: {
	node: ReplyNode;
	renderReply: (reply: Reply) => ReactNode;
	uni: string;
	t: ForumCopy;
	locale: Locale;
}): ReactNode {
	const { reply, children } = node;
	return (
		<li
			id={`reply-${reply.id}`}
			tabIndex={-1}
			className="scroll-mt-28 border-t border-sage py-3 wrap-anywhere focus-visible:outline-2"
		>
			<div className="flex flex-wrap items-center gap-x-3 text-sm font-bold text-muted">
				{reply.live && (
					<ForumAuthor
						author={reply.live.author}
						question={reply.questionId}
						reply={reply.id}
						uni={uni}
						t={t}
						locale={locale}
					/>
				)}
				<span className="ml-auto text-right">
					<QuestionDate
						date={reply.createdAt}
						locale={locale}
						copy={t.universityDetail.forum.question}
					/>
				</span>
			</div>
			{renderReply(reply)}
			{children.length > 0 && (
				<ul className="mt-2 border-l border-sage pl-2 sm:pl-5 lg:pl-7">
					{children.map((child) => (
						<ForumThreadReply
							key={child.reply.id}
							node={child}
							uni={uni}
							t={t}
							locale={locale}
							renderReply={renderReply}
						/>
					))}
				</ul>
			)}
		</li>
	);
}

export function ReplyComposer({
	thread,
	viewerKey,
	unavailable = false,
	manager,
	t,
	posted,
}: {
	thread: ForumThread;
	viewerKey: string;
	unavailable?: boolean;
	manager: QuestionManager;
	t: ForumCopy;
	posted: (id: string) => void;
}) {
	const { user, expireSession } = useAuth();
	const client = useQueryClient();
	const { forum } = t.universityDetail;
	const [value, setValue] = useState(() => manager.replyDraft.current);
	const [failed, setFailed] = useState(false);
	const input = useRef<HTMLTextAreaElement>(null);
	const sending = useRef(false);
	const { pending, form } = manager;
	const valid =
		!unavailable &&
		!!value.trim() &&
		value.length <= 2000 &&
		manager.canWrite &&
		!pending;
	useEffect(() => {
		input.current?.focus();
	}, []);
	async function send(event: FormEvent) {
		event.preventDefault();
		if (!valid || !user || sending.current) return;
		sending.current = true;
		form.onPending(true);
		setFailed(false);
		try {
			const result = await postReply(thread.id, value, manager.parentId);
			if (!input.current) return;
			await reconcileReplyCreate(
				client,
				user.id,
				thread.universitySlug,
				result.data,
				result.cacheRefreshPending,
			);
			if (!input.current) return;
			manager.finishReply();
			manager.setMessage(
				result.cacheRefreshPending ? forum.postedRefreshPending : forum.posted,
			);
			posted(result.data.id);
		} catch (error) {
			if (!input.current) return;
			if (error instanceof UnauthenticatedError) expireSession();
			else if (
				manager.parentId &&
				error instanceof ApiError &&
				error.status === 400
			) {
				setFailed(true);
				void refreshThreadRepliesOnParentError(
					client,
					thread.universitySlug,
					thread.id,
					viewerKey,
				);
			} else if (
				error instanceof ApiError &&
				[404, 409, 403].includes(error.status)
			) {
				manager.finishReply();
				manager.setMessage(forum.closed);
				refreshDiscussionState(
					client,
					user.id,
					thread.universitySlug,
					thread.id,
				);
			} else setFailed(true);
		} finally {
			sending.current = false;
			form.onPending(false);
		}
	}
	return (
		<form className="mt-4 grid gap-2" onSubmit={send} aria-busy={pending}>
			<label className="font-bold" htmlFor="forum-reply">
				{forum.yourReply}
			</label>
			<textarea
				id="forum-reply"
				ref={input}
				rows={3}
				required
				value={value}
				readOnly={pending || unavailable}
				aria-describedby="reply-count"
				aria-invalid={value.length > 2000}
				placeholder={forum.placeholder}
				className={`w-full scroll-mt-28 resize-y rounded-leaf border border-muted bg-bg px-4 py-3 text-text ${focus}`}
				onChange={(e) => {
					const el = e.currentTarget;
					manager.replyDraft.current = el.value;
					setValue(el.value);
					form.onDirty(!!el.value);
					setFailed(false);
					el.style.height = "auto";
					el.style.height = `${Math.min(320, el.scrollHeight + 2)}px`;
				}}
				onKeyDown={(e) => {
					if (e.nativeEvent.isComposing) return;
					if (e.key === "Escape" && !pending) {
						e.preventDefault();
						form.onCancel();
					}
					if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
						e.preventDefault();
						e.currentTarget.form?.requestSubmit();
					}
				}}
			/>
			<div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
				<span>{forum.question.publicNotice}</span>
				<span
					id="reply-count"
					className={value.length > 2000 ? "text-danger" : ""}
				>
					{formatMessage(forum.question.counter, {
						count: value.length,
						limit: 2000,
					})}
				</span>
			</div>
			{unavailable ? (
				<p role="alert" className="text-danger">
					{forum.parentUnavailable}
				</p>
			) : (
				failed && (
					<p role="alert" className="text-danger">
						{forum.replyError}
					</p>
				)
			)}
			<div className="flex flex-wrap justify-end gap-3">
				<button
					type="button"
					className={outline}
					disabled={pending}
					onClick={form.onCancel}
				>
					{forum.question.cancel}
				</button>
				<button
					type="submit"
					disabled={!valid}
					className={`${submitButton} sm:w-auto disabled:opacity-60`}
				>
					{pending ? forum.question.pending : forum.post}
				</button>
			</div>
		</form>
	);
}
