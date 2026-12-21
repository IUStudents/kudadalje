import { type FormEvent, useEffect, useRef, useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import { useDemoSession } from "../../lib/demoSession";
import { questionErrors, questionLimits } from "../../lib/forum/questions";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { ConfirmationDialog, outline } from "../ui/ConfirmationDialog";
import {
	card,
	ErrorSlot,
	submitButton,
	useFieldValidation,
} from "../ui/FormField";

type Field = "title" | "content";
export default function ForumQuestionForm({
	slug,
	viewer,
	locale,
	t,
	onClose,
}: {
	slug: string;
	viewer: PublicProfile;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
	onClose: (id?: string) => void;
}) {
	const { submitQuestion } = useDemoSession();
	const copy = t.universityDetail.forum.question;
	const title = useRef<HTMLInputElement>(null);
	const content = useRef<HTMLTextAreaElement>(null);
	const [lengths, setLengths] = useState({ title: 0, content: 0 });
	const [confirm, setConfirm] = useState(false);
	const [status, setStatus] = useState<"editing" | "pending" | "failed">(
		"editing",
	);
	const pending = status === "pending";
	const sending = useRef(false);

	useEffect(() => {
		const field = title.current;
		if (!field || field.form?.contains(document.activeElement)) return;
		field.focus({ preventScroll: true });
		field.form?.scrollIntoView({ block: "start" });
	}, []);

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
		const id = `question-${name}`;
		return {
			id,
			name,
			readOnly: pending,
			"aria-invalid": !!fields.errors[name],
			"aria-describedby": `${id}-count ${id}-error`,
			onChange: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				const length = event.currentTarget.value.length;
				setLengths((prev) => ({ ...prev, [name]: length }));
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
				<ErrorSlot id={`question-${name}-error`}>
					{fields.errors[name]}
				</ErrorSlot>
				<span
					id={`question-${name}-count`}
					className="shrink-0 pt-1 text-sm tabular-nums text-muted"
				>
					{formatMessage(copy.counter, {
						count: formatCount(lengths[name]),
						limit: limits[name],
					})}
				</span>
			</div>
		);
	}

	function cancel() {
		if (sending.current) return;
		if (title.current?.value || content.current?.value) setConfirm(true);
		else onClose();
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sending.current || !title.current || !content.current) return;
		const errors = validate();
		fields.showAllErrors(errors);
		if (errors.title || errors.content) {
			(errors.title ? title : content).current?.focus();
			return;
		}
		sending.current = true;
		setStatus("pending");
		try {
			const created = await submitQuestion({
				universitySlug: slug,
				title: title.current.value,
				content: content.current.value,
			});
			if (title.current) onClose(created.id);
		} catch {
			sending.current = false;
			setStatus("failed");
		}
	}

	return (
		<>
			<form
				noValidate
				aria-labelledby="question-heading"
				aria-busy={pending}
				onSubmit={submit}
				onKeyDown={(event) => {
					if (event.key === "Escape" && !event.nativeEvent.isComposing) {
						event.preventDefault();
						cancel();
					}
				}}
				className={`${card} mt-6 grid scroll-mt-28 gap-5 text-text lg:gap-6`}
			>
				<div>
					<h3
						id="question-heading"
						className="font-display text-2xl font-semibold lg:text-[28px]"
					>
						{copy.ask}
					</h3>
					<p className="mt-1 text-sm text-muted wrap-anywhere">
						{formatMessage(copy.author, {
							name: `${viewer.firstName} ${viewer.lastName.charAt(0)}.`,
							role: t.profile.roles[viewer.role],
						})}
					</p>
				</div>
				<div>
					<label htmlFor="question-title" className="font-bold">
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
					<label htmlFor="question-content" className="font-bold">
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
				<p className="text-sm text-muted">{copy.demo}</p>
				{status === "failed" && (
					<p role="alert" className="font-bold text-danger">
						{copy.error}
					</p>
				)}
				<div className="flex flex-col gap-3 sm:flex-row-reverse">
					<button
						type="submit"
						disabled={pending}
						className={`${submitButton} sm:w-auto disabled:opacity-60`}
					>
						{pending ? copy.pending : copy.post}
					</button>
					<button
						type="button"
						disabled={pending}
						onClick={cancel}
						className={outline}
					>
						{copy.cancel}
					</button>
				</div>
			</form>
			<span role="status" className="sr-only">
				{pending ? copy.pending : ""}
			</span>
			{confirm && (
				<ConfirmationDialog
					dismiss={copy.keep}
					onClose={() => setConfirm(false)}
					options={{
						title: copy.discardTitle,
						body: copy.discardBody,
						destructive: true,
						confirm: copy.discard,
						onConfirm: () => onClose(),
					}}
				/>
			)}
		</>
	);
}
