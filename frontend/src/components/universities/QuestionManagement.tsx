import { useEffect, useRef, useState } from "react";
import { type Discussion, discussionDate } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import { type DemoQuestion, ownedQuestion } from "../../lib/forum/questions";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { ConfirmationDialog } from "../ui/ConfirmationDialog";
import { focus } from "../ui/FormField";
import { Icon } from "../ui/Icon";

type Copy =
	Translations<"universityDetail">["universityDetail"]["forum"]["question"];
type Editor = "create" | DemoQuestion;
type Destination =
	{ id: string; action?: "edit" | "delete" | "created" } | "start";
export type QuestionManager = ReturnType<typeof useQuestionManager>;

export function useQuestionManager(
	threads: Discussion[],
	copy: Copy,
	onDeleted?: (id: string) => void,
) {
	const { account, deleteQuestion } = useDemoSession();
	const [editor, setEditor] = useState<Editor>();
	const [discard, setDiscard] = useState<{ next?: Editor }>();
	const [removing, setRemoving] = useState<DemoQuestion>();
	const [failed, setFailed] = useState(false);
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState("");
	const dirty = useRef(false);
	const deleting = useRef(false);
	const start = useRef<HTMLElement | null>(null);
	const [destination, setDestination] = useState<Destination>();

	useEffect(() => {
		if (!destination) return;
		if (destination === "start") {
			(start.current ?? document.getElementById("question-title"))?.focus();
		} else {
			const { id, action } = destination;
			const selector =
				action === "edit" || action === "delete"
					? `[data-action="${action}"]`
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
		setMessage("");
		setEditor(next);
		if (!next && editor)
			setDestination(
				editor === "create" ? "start" : { id: editor.id, action: "edit" },
			);
	}
	function request(next?: Editor) {
		if (pending) return;
		if (dirty.current) setDiscard({ next });
		else switchTo(next);
	}
	function saved(id: string) {
		dirty.current = false;
		setEditor(undefined);
		setMessage(editor === "create" ? copy.success : copy.updated);
		setDestination(editor === "create" ? { id, action: "created" } : { id });
	}

	async function confirmDelete(question: DemoQuestion) {
		if (deleting.current) return;
		deleting.current = true;
		setPending(true);
		setFailed(false);
		const index = threads.findIndex((thread) => thread.id === question.id);
		const neighbor = threads[index + 1] ?? threads[index - 1];
		try {
			await deleteQuestion(question.id);
			setRemoving(undefined);
			setMessage(copy.deleted);
			setDestination(neighbor ? { id: neighbor.id } : "start");
			onDeleted?.(question.id);
		} catch {
			setFailed(true);
		} finally {
			deleting.current = false;
			setPending(false);
		}
	}

	const editing = editor && editor !== "create" ? editor : undefined;
	const dialog = discard ? (
		<ConfirmationDialog
			dismiss={editing ? copy.keepEditing : copy.keep}
			onClose={() => setDiscard(undefined)}
			options={{
				title: editing ? copy.discardEditTitle : copy.discardTitle,
				body: editing ? copy.discardEditBody : copy.discardBody,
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
		account,
		editor,
		editing,
		request,
		dialog,
		pending,
		start,
		message,
		setMessage,
		remove(question: DemoQuestion) {
			setFailed(false);
			setMessage("");
			setRemoving(question);
		},
		form: {
			onCancel: () => request(),
			onSaved: saved,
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
	updatedAt?: string;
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

const action = `inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-leaf px-2 hover:bg-alt active:brightness-75 disabled:opacity-60 ${focus}`;
export function QuestionFooter({
	thread,
	manager,
	count,
	t,
	className,
}: {
	thread: Omit<Discussion, "replies">;
	manager: QuestionManager;
	count: number;
	t: Translations<"profile" | "universityDetail">;
	className: string;
}) {
	const { forum } = t.universityDetail;
	const question = ownedQuestion(manager.account, thread);
	const { copy, pending } = manager;
	return (
		<div
			className={`@container flex flex-wrap items-center justify-between gap-x-3 text-sm font-bold text-muted ${className}`}
		>
			<span>
				{count === 0
					? forum.noReplies
					: count === 1
						? t.profile.oneReply
						: formatMessage(forum.replies, { count })}
			</span>
			{question && manager.editing?.id !== thread.id && (
				<div className="flex w-full flex-wrap gap-1 @xs:w-auto">
					<button
						type="button"
						data-action="edit"
						className={`${action} text-muted scroll-mt-28`}
						disabled={pending}
						aria-label={formatMessage(copy.editLabel, {
							title: question.title,
						})}
						onClick={() => manager.request(question)}
					>
						<Icon name="pen" className="size-4" />
						{copy.edit}
					</button>
					<button
						type="button"
						data-action="delete"
						className={`${action} text-danger scroll-mt-28`}
						disabled={pending}
						aria-label={formatMessage(copy.deleteLabel, {
							title: question.title,
						})}
						onClick={() => manager.remove(question)}
					>
						<Icon name="trash" className="size-4" />
						{copy.delete}
					</button>
				</div>
			)}
		</div>
	);
}
