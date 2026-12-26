import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { discussionDate } from "../../lib/activity";
import {
	type DashboardPost,
	dashboardTabsKey,
	UnauthenticatedError,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
import {
	deleteQuestion,
	type ForumWriteResult,
	type Question,
	reconcileQuestionWrite,
	refreshQuestionEditError,
} from "../../lib/forum/api";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { ConfirmationDialog } from "../ui/ConfirmationDialog";
import { focus } from "../ui/FormField";
import { Icon } from "../ui/Icon";

type Copy =
	Translations<"universityDetail">["universityDetail"]["forum"]["question"];
export type Editable = Pick<
	DashboardPost,
	"id" | "title" | "body" | "universitySlug" | "revision"
>;
type Editor = "create" | Editable | { reply: string; parentId?: string };
type Destination =
	{ id: string; action?: "edit" | "delete" | "created" | "reply" } | "start";
export type QuestionManager = ReturnType<typeof useQuestionManager>;

export function useQuestionManager(
	threads: {
		id: string;
		lockedAt?: string | null;
		deletedAt?: string | null;
	}[],
	copy: Copy,
	onDeleted?: (id: string) => void,
) {
	const { user, verified, expireSession } = useAuth();
	const client = useQueryClient();
	const alive = useRef(false);
	useEffect(() => {
		alive.current = true;
		return () => {
			alive.current = false;
		};
	}, []);
	const canWrite = !!user && verified;
	const account = canWrite ? user : null;
	const [editor, setEditor] = useState<Editor>();
	const [discard, setDiscard] = useState<{ next?: Editor }>();
	const [removing, setRemoving] = useState<Editable>();
	const [failed, setFailed] = useState(false);
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState("");
	const dirty = useRef(false);
	const replyDraft = useRef("");
	const deleting = useRef(false);
	const start = useRef<HTMLElement | null>(null);
	const [destination, setDestination] = useState<Destination>();

	useEffect(() => {
		if (!destination) return;
		if (destination === "start") {
			(
				start.current ??
				document.getElementById("question-title") ??
				document.querySelector<HTMLElement>(
					'[role="tab"][aria-selected="true"], [data-account-sections-select]',
				)
			)?.focus();
		} else {
			const { id, action } = destination;
			const selector =
				action === "edit" || action === "delete"
					? `[data-action="manage"], [data-action="${action}"]`
					: action === "reply"
						? '[data-action="reply"]'
						: "h2,h3[tabindex],input";
			const element = document
				.getElementById(id)
				?.querySelector<HTMLElement>(selector);
			element?.focus({ preventScroll: true });
			if (action === "created")
				document
					.getElementById("question-status")
					?.scrollIntoView({ block: "start" });
			else element?.scrollIntoView({ block: "nearest" });
		}
		setDestination(undefined);
	}, [destination]);

	function switchTo(next?: Editor) {
		dirty.current = false;
		replyDraft.current = "";
		setMessage("");
		setEditor(next);
		if (!next && editor)
			setDestination(
				editor === "create"
					? "start"
					: "reply" in editor
						? {
								id: editor.parentId ? `reply-${editor.parentId}` : editor.reply,
								action: "reply",
							}
						: { id: editor.id, action: "edit" },
			);
	}
	function request(next?: Editor) {
		if (pending || !canWrite) return;
		if (dirty.current) setDiscard({ next });
		else switchTo(next);
	}
	function saved(id: string, cacheRefreshPending: boolean) {
		dirty.current = false;
		setEditor(undefined);
		setMessage(
			cacheRefreshPending
				? copy.savedRefreshPending
				: editor === "create"
					? copy.success
					: copy.updated,
		);
		setDestination(editor === "create" ? { id, action: "created" } : { id });
	}

	async function changed(
		result: ForumWriteResult<Question>,
		kind: "create" | "edit" | "delete",
	) {
		if (!alive.current || !user) return;
		await reconcileQuestionWrite(
			client,
			user.id,
			result.data,
			kind,
			result.cacheRefreshPending,
		);
		if (!alive.current) return;
		if (kind !== "delete") saved(result.data.id, result.cacheRefreshPending);
	}
	async function confirmDelete(question: Editable) {
		if (deleting.current || !canWrite) return;
		deleting.current = true;
		setPending(true);
		setFailed(false);
		const index = threads.findIndex((thread) => thread.id === question.id);
		const neighbor = threads[index + 1] ?? threads[index - 1];
		try {
			const result = await deleteQuestion(question.id);
			await changed(result, "delete");
			if (!alive.current) return;
			if (replying === question.id) switchTo();
			setRemoving(undefined);
			setMessage(
				result.cacheRefreshPending ? copy.deletedRefreshPending : copy.deleted,
			);
			setDestination(neighbor ? { id: neighbor.id } : "start");
			onDeleted?.(question.id);
		} catch (error) {
			if (!alive.current) return;
			if (error instanceof UnauthenticatedError) expireSession();
			if (user) {
				refreshQuestionEditError(client, user.id, question.universitySlug);
				void client.invalidateQueries({
					queryKey: [...dashboardTabsKey, user.id, "replies"],
				});
			}
			setFailed(true);
		} finally {
			deleting.current = false;
			setPending(false);
		}
	}

	const editing =
		editor && editor !== "create" && !("reply" in editor) ? editor : undefined;
	const replying =
		editor && editor !== "create" && "reply" in editor
			? editor.reply
			: undefined;
	const editorId = editing?.id ?? replying;
	const selected = threads.find((q) => q.id === editorId);
	const closed =
		!!editorId && (!selected || !!selected.lockedAt || !!selected.deletedAt);
	useEffect(() => {
		if (!closed || pending) return;
		dirty.current = false;
		replyDraft.current = "";
		setEditor(undefined);
		setDiscard(undefined);
		setMessage(copy.unavailable);
	}, [closed, pending, copy.unavailable]);
	const dialog = discard ? (
		<ConfirmationDialog
			dismiss={editing ? copy.keepEditing : copy.keep}
			onClose={() => setDiscard(undefined)}
			options={{
				title: replying
					? copy.discardReply
					: editing
						? copy.discardEditTitle
						: copy.discardTitle,
				body: editing || replying ? copy.discardEditBody : copy.discardBody,
				destructive: true,
				confirm: editing ? copy.discardChanges : copy.discard,
				onConfirm: () => switchTo(discard.next),
			}}
		/>
	) : removing ? (
		<ConfirmationDialog
			dismiss={copy.cancel}
			onClose={() => {
				setRemoving(undefined);
				setDestination({ id: removing.id, action: "delete" });
			}}
			options={{
				title: copy.deleteTitle,
				body: (
					<>
						<strong className="mb-3 block whitespace-pre-wrap text-text">
							{removing.title}
						</strong>
						{copy.deleteBody}
					</>
				),
				destructive: true,
				confirm: pending ? copy.deleting : copy.confirmDelete,
				busy: pending,
				keepOpen: true,
				error: failed ? copy.deleteError : undefined,
				onConfirm: () => void confirmDelete(removing),
			}}
		/>
	) : null;
	return {
		copy,
		viewerId: user?.id,
		account,
		canWrite,
		replying,
		replyDraft,
		parentId:
			editor && editor !== "create" && "reply" in editor
				? editor.parentId
				: undefined,
		finishReply() {
			dirty.current = false;
			replyDraft.current = "";
			setEditor(undefined);
		},
		editor,
		editing,
		request,
		dialog,
		pending,
		start,
		message,
		setMessage,
		remove(question: Editable) {
			setFailed(false);
			setMessage("");
			setRemoving(question);
		},
		form: {
			onCancel: () => request(),
			onSaved: changed,
			canWrite,
			onDirty: (value: boolean) => {
				dirty.current = value;
			},
			onPending: setPending,
		},
	};
}

export function QuestionDate({
	date,
	updatedAt,
	locale,
	copy,
}: {
	date: string;
	updatedAt?: string | null;
	locale: Locale;
	copy: Copy;
}) {
	return (
		<span className="font-normal">
			<time dateTime={date}>{discussionDate(date, locale)}</time>
			{updatedAt && (
				<>
					{" "}
					·{" "}
					<time dateTime={updatedAt}>
						<span aria-hidden="true">{copy.edited}</span>
						<span className="sr-only">
							{formatMessage(copy.editedDate, {
								date: discussionDate(updatedAt, locale),
							})}
						</span>
					</time>
				</>
			)}
		</span>
	);
}

type ActionProps = {
	question: Editable;
	manager: QuestionManager;
	canEdit?: boolean;
	canDelete?: boolean;
};

export function QuestionActionMenu({
	question,
	manager,
	canEdit = true,
	canDelete = true,
}: ActionProps) {
	const id = useId();
	const root = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);

	const dismiss = useCallback(() => {
		setOpen(false);
		trigger.current?.focus({ preventScroll: true });
	}, []);

	useEffect(() => {
		if (!open) return;
		function outside(event: Event) {
			if (event.target instanceof Node && !root.current?.contains(event.target))
				setOpen(false);
		}
		function closeOnEscape(event: KeyboardEvent) {
			if (event.key === "Escape") dismiss();
		}
		document.addEventListener("pointerdown", outside);
		document.addEventListener("focusin", outside);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("focusin", outside);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [open, dismiss]);

	if (!canEdit && !canDelete) return null;

	return (
		<div ref={root} className="relative shrink-0">
			<button
				ref={trigger}
				type="button"
				data-action="manage"
				aria-label={formatMessage(manager.copy.actionsLabel, {
					title: question.title,
				})}
				aria-expanded={open}
				aria-controls={id}
				disabled={manager.pending}
				className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-leaf text-muted hover:bg-alt aria-expanded:bg-alt disabled:opacity-60 ${focus}`}
				onClick={() => {
					trigger.current?.focus({ preventScroll: true });
					setOpen(!open);
				}}
			>
				<svg
					aria-hidden="true"
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="currentColor"
				>
					<circle cx="5" cy="12" r="2" />
					<circle cx="12" cy="12" r="2" />
					<circle cx="19" cy="12" r="2" />
				</svg>
			</button>
			<div
				id={id}
				hidden={!open}
				className="absolute top-full right-0 z-10 mt-1 w-44 rounded-leaf border border-sage bg-surface p-1 text-sm font-bold shadow-lg"
			>
				<QuestionActions
					question={question}
					manager={manager}
					canEdit={canEdit}
					canDelete={canDelete}
					onSelect={dismiss}
				/>
			</div>
		</div>
	);
}

const action = `inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-1.5 rounded-leaf px-2 hover:bg-alt active:brightness-75 disabled:opacity-60 ${focus}`;
export function QuestionActions({
	question,
	manager,
	canEdit = true,
	canDelete = true,
	onSelect,
}: ActionProps & { onSelect?: () => void }) {
	const { copy, pending } = manager;
	const button = onSelect
		? `${action} w-full justify-start`
		: `${action} justify-center`;
	if (!canEdit && !canDelete) return null;
	return (
		<>
			{manager.account && manager.editing?.id !== question.id && (
				<div
					className={
						onSelect ? "grid gap-1" : "flex w-full flex-wrap gap-1 @xs:w-auto"
					}
				>
					{canEdit && (
						<button
							type="button"
							data-action="edit"
							className={`${button} text-muted scroll-mt-28`}
							disabled={pending}
							aria-label={formatMessage(copy.editLabel, {
								title: question.title,
							})}
							onClick={() => {
								onSelect?.();
								manager.request(question);
							}}
						>
							<Icon name="pen" className="size-4" />
							{copy.edit}
						</button>
					)}
					{canDelete && (
						<button
							type="button"
							data-action="delete"
							className={`${button} text-danger scroll-mt-28`}
							disabled={pending || !!manager.editor}
							aria-label={formatMessage(copy.deleteLabel, {
								title: question.title,
							})}
							onClick={() => {
								onSelect?.();
								manager.remove(question);
							}}
						>
							<Icon name="trash" className="size-4" />
							{copy.delete}
						</button>
					)}
				</div>
			)}
		</>
	);
}
