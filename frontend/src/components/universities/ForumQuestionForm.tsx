import { useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ApiError, UnauthenticatedError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import {
	type ForumWriteResult,
	type Question,
	questionOptions,
	refreshQuestionEditError,
	writeQuestion,
} from "../../lib/forum/api";
import { questionErrors, questionLimits } from "../../lib/forum/questions";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { outline } from "../ui/ConfirmationDialog";
import {
	card,
	ErrorSlot,
	submitButton,
	useFieldValidation,
} from "../ui/FormField";
import type { Editable } from "./QuestionManagement";

type Field = "title" | "content";
export default function ForumQuestionForm({
	slug,
	question,
	locale,
	t,
	onSaved,
	canWrite,
	onCancel,
	onDirty,
	onPending,
}: {
	slug: string;
	question?: Editable;
	canWrite: boolean;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
	onSaved: (
		result: ForumWriteResult<Question>,
		kind: "create" | "edit",
	) => Promise<void>;
	onCancel: () => void;
	onDirty: (dirty: boolean) => void;
	onPending: (pending: boolean) => void;
}) {
	const { user: viewer, expireSession } = useAuth();
	const client = useQueryClient();
	const [latest, setLatest] = useState<Question>();
	const [reviewed, setReviewed] = useState(false);
	const copy = t.universityDetail.forum.question;
	const title = useRef<HTMLInputElement>(null);
	const content = useRef<HTMLTextAreaElement>(null);
	const prefix = question?.id ?? "question";
	const [values, setValues] = useState({
		title: question?.title ?? "",
		content: question?.body ?? "",
	});
	const changed =
		!question ||
		values.title.trim() !== question.title ||
		values.content.trim() !== (question.body ?? "");
	const progress = question ? copy.saving : copy.pending;
	const [status, setStatus] = useState<"editing" | "pending" | "failed">(
		"editing",
	);
	const pending = status === "pending";
	const sending = useRef(false);

	useEffect(() => {
		const field = title.current;
		if (!field || field.form?.contains(document.activeElement)) return;
		field.focus({ preventScroll: true });
		if (question) field.scrollIntoView({ block: "nearest" });
		else field.form?.scrollIntoView({ block: "start" });
	}, [question]);

	// The browser may not ship Bosnian number data. Both locales group by thousands.
	function formatCount(value: number) {
		const count = value.toLocaleString("en-US");
		return locale === "bs" ? count.replaceAll(",", ".") : count;
	}
	const limits = {
		title: formatCount(questionLimits.title),
		content: formatCount(questionLimits.content),
	};
	function validate() {
		const issues: Partial<Record<Field, string>> = {};
		const errors = questionErrors(
			title.current?.value ?? "",
			content.current?.value,
		);
		if (errors.title)
			issues.title =
				errors.title === "required"
					? copy.required
					: formatMessage(copy.titleLimit, { limit: limits.title });
		if (errors.content)
			issues.content = formatMessage(copy.contentLimit, {
				limit: limits.content,
			});
		return issues;
	}
	const fields = useFieldValidation<Field>(validate);

	function fieldProps(name: Field) {
		const id = `${prefix}-${name}`;
		return {
			id,
			name,
			value: values[name],
			readOnly: pending,
			"aria-invalid": !!fields.errors[name],
			"aria-describedby": `${id}-count ${id}-error`,
			onChange: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				const next = { ...values, [name]: event.currentTarget.value };
				setValues(next);
				onDirty(
					next.title !== (question?.title ?? "") ||
						next.content !== (question?.body ?? ""),
				);
				fields.validateOnChange(name);
				if (status === "failed") setStatus("editing");
			},
			onBlur: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) =>
				fields.validateOnBlur(name, event.currentTarget.value),
			onAnimationEnd: () => fields.stopShake(name),
		};
	}

	function feedback(name: Field) {
		return (
			<div className="flex justify-between gap-2">
				<ErrorSlot id={`${prefix}-${name}-error`}>
					{fields.errors[name]}
				</ErrorSlot>
				<span
					id={`${prefix}-${name}-count`}
					className="shrink-0 pt-1 text-sm tabular-nums text-muted"
				>
					{formatMessage(copy.counter, {
						count: formatCount(values[name].length),
						limit: limits[name],
					})}
				</span>
			</div>
		);
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (
			!canWrite ||
			(latest && !reviewed) ||
			!changed ||
			sending.current ||
			!title.current ||
			!content.current
		)
			return;
		const errors = validate();
		fields.showAllErrors(errors);
		if (errors.title || errors.content) {
			(errors.title ? title : content).current?.focus();
			return;
		}
		sending.current = true;
		setStatus("pending");
		onPending(true);
		try {
			const result = await writeQuestion(slug, values, latest ?? question);
			if (title.current) await onSaved(result, question ? "edit" : "create");
		} catch (error) {
			if (!title.current) return;
			if (error instanceof UnauthenticatedError) expireSession();
			if (question && error instanceof ApiError) {
				if (viewer) refreshQuestionEditError(client, viewer.id, slug);
				if (error.code === "stale_question") {
					setReviewed(false);
					setLatest(
						await client
							.fetchQuery(questionOptions(question.id, viewer?.id))
							.catch(() => undefined),
					);
				}
			}
			sending.current = false;
			setStatus("failed");
		} finally {
			onPending(false);
		}
	}

	return (
		<>
			<form
				noValidate
				aria-labelledby={`${prefix}-heading`}
				aria-busy={pending}
				onSubmit={submit}
				onKeyDown={(event) => {
					if (event.key === "Escape" && !event.nativeEvent.isComposing) {
						event.preventDefault();
						if (!sending.current) onCancel();
					}
				}}
				className={`${question ? "mt-3" : `${card} mt-6`} grid min-w-0 grid-cols-1 scroll-mt-28 gap-5 text-text lg:gap-6`}
			>
				<div>
					<h3
						id={`${prefix}-heading`}
						className="font-display text-2xl font-semibold lg:text-[28px]"
					>
						{question ? copy.editTitle : copy.ask}
					</h3>
					{!question && viewer && (
						<p className="mt-1 text-sm text-muted wrap-anywhere">
							{formatMessage(copy.author, {
								name: `${viewer.firstName} ${viewer.lastName.charAt(0)}.`,
								role: t.profile.dashboard.roles[viewer.role],
							})}
						</p>
					)}
				</div>
				<div>
					<label htmlFor={`${prefix}-title`} className="font-bold">
						{copy.title} <span aria-hidden="true">*</span>
					</label>
					<input
						{...fieldProps("title")}
						type="text"
						required
						ref={title}
						placeholder={copy.titleHint}
						className={fields.fieldClass(
							"title",
							"mt-2 h-13 scroll-mt-28 px-4",
						)}
					/>
					{feedback("title")}
				</div>
				<div>
					<label htmlFor={`${prefix}-content`} className="font-bold">
						{copy.content}
					</label>
					<textarea
						{...fieldProps("content")}
						ref={content}
						placeholder={copy.contentHint}
						className={fields.fieldClass(
							"content",
							"mt-2 min-h-36 resize-y scroll-mt-28 px-4 py-3 lg:min-h-40",
						)}
					/>
					{feedback("content")}
				</div>
				<p className="text-sm text-muted">{copy.publicNotice}</p>
				{latest && (
					<div role="alert" className="rounded-leaf bg-alt p-4 wrap-anywhere">
						<strong>{copy.conflict}</strong>
						<p>{latest.title}</p>
						<p className="whitespace-pre-wrap">{latest.body}</p>
						<label className="flex min-h-11 items-center gap-2">
							<input
								type="checkbox"
								checked={reviewed}
								onChange={(e) => setReviewed(e.target.checked)}
							/>
							{copy.review}
						</label>
					</div>
				)}
				{status === "failed" && (!latest || reviewed) && (
					<p role="alert" className="font-bold text-danger">
						{question ? copy.editError : copy.error}
					</p>
				)}
				<div className="flex flex-col gap-3 sm:flex-row-reverse">
					<button
						type="submit"
						disabled={
							pending || !changed || !canWrite || (!!latest && !reviewed)
						}
						className={`${submitButton} sm:w-auto disabled:opacity-60`}
					>
						{pending ? progress : question ? copy.save : copy.post}
					</button>
					<button
						type="button"
						disabled={pending}
						onClick={onCancel}
						className={outline}
					>
						{copy.cancel}
					</button>
				</div>
			</form>
			<span role="status" className="sr-only">
				{pending ? progress : ""}
			</span>
		</>
	);
}
