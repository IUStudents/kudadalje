import { useEffect, useId, useRef, useState } from "react";
import { UnauthenticatedError } from "../../lib/api";
import type { Locale } from "../../lib/locale";
import {
	type Download,
	downloadBlob,
	UnsupportedNameError,
} from "../../lib/quiz/export/download";
import {
	type QuizCopy,
	type QuizResultSummary,
	shareText,
} from "../../lib/quiz/resultSummary";
import { Icon, type IconName } from "../ui/Icon";

type ShareResultsProps = {
	summary: QuizResultSummary;
	locale: Locale;
	t: QuizCopy;
	pdfDisplayName?: string;
	/** Provided only for authenticated users; lazily saves and returns the shareable URL. */
	getShareUrl?: () => Promise<string>;
	/** Optional already-saved URL so native share can include it synchronously. */
	cachedShareUrl?: string;
	label: string;
	className: string;
};

type Action = "copyLink" | "copy" | "direct" | "pdf" | "png";
type ActionItem = readonly [
	Action,
	IconName,
	(
		| "copyLinkDescription"
		| "copyDescription"
		| "directDescription"
		| "pdfDescription"
		| "pngDescription"
	),
];

const guestActions: readonly ActionItem[] = [
	["copy", "copy", "copyDescription"],
	["pdf", "report", "pdfDescription"],
	["png", "image", "pngDescription"],
];

const memberActions: readonly ActionItem[] = [
	["copyLink", "link", "copyLinkDescription"],
	["copy", "copy", "copyDescription"],
	["direct", "share", "directDescription"],
	["pdf", "report", "pdfDescription"],
	["png", "image", "pngDescription"],
];

type Feedback = {
	message: string;
	error?: boolean;
	manualText?: string;
	manualLabel?: string;
	file?: Download;
};

export default function ShareResults(props: ShareResultsProps) {
	const [trigger, setTrigger] = useState<HTMLButtonElement>();
	return (
		<>
			<button
				type="button"
				className={props.className}
				aria-haspopup="dialog"
				onClick={(event) => setTrigger(event.currentTarget)}
			>
				{props.label}
			</button>
			{trigger && (
				<ShareDialog
					{...props}
					trigger={trigger}
					onClose={() => setTrigger(undefined)}
				/>
			)}
		</>
	);
}

function ShareDialog({
	summary,
	locale,
	t,
	pdfDisplayName,
	getShareUrl,
	cachedShareUrl,
	trigger,
	onClose,
}: ShareResultsProps & { trigger: HTMLButtonElement; onClose: () => void }) {
	const copy = t.sharing;
	const text = shareText(summary);
	const visibleActions = getShareUrl ? memberActions : guestActions;
	const dialog = useRef<HTMLDialogElement>(null);
	const fromBackdrop = useRef(false);
	const id = useId();
	const [busy, setBusy] = useState<Action>();
	const [feedback, setFeedback] = useState<Feedback>();
	const file = feedback?.file;

	useEffect(() => {
		const panel = dialog.current;
		if (!panel) return;
		const previous = document.documentElement.style.overflow;
		document.documentElement.style.overflow = "hidden";
		panel.showModal();
		panel.querySelector("h2")?.focus();
		return () => {
			panel.close();
			document.documentElement.style.overflow = previous;
			if (trigger.isConnected) trigger.focus({ preventScroll: true });
		};
	}, [trigger]);

	useEffect(() => {
		if (file)
			return () => {
				setTimeout(() => URL.revokeObjectURL(file.url), 1000);
			};
	}, [file]);

	async function copyResults(fallback: boolean) {
		const prefix = fallback ? `${copy.unavailable} ` : "";
		try {
			await navigator.clipboard.writeText(text);
			setFeedback({ message: prefix + copy.copied });
		} catch {
			setFeedback({
				message: prefix + copy.copyManually,
				manualText: text,
				manualLabel: copy.copyManually,
			});
		}
	}

	async function copyLink() {
		if (!getShareUrl) return;
		const url = await getShareUrl();
		if (!dialog.current?.open) return;
		try {
			await navigator.clipboard.writeText(url);
			setFeedback({ message: copy.linkCopied });
		} catch {
			setFeedback({
				message: copy.copyLinkManually,
				manualText: url,
				manualLabel: copy.copyLinkManually,
			});
		}
	}

	async function run(action: Action) {
		if (busy) return;
		setFeedback(undefined);
		setBusy(action);
		try {
			if (action === "copyLink") {
				await copyLink();
			} else if (action === "direct") {
				if (navigator.share) {
					try {
						await navigator.share({
							title: copy.reportTitle,
							text,
							...(cachedShareUrl ? { url: cachedShareUrl } : {}),
						});
						onClose();
						return;
					} catch (error) {
						if (error instanceof DOMException && error.name === "AbortError")
							return;
					}
				}
				if (dialog.current?.open) await copyResults(true);
			} else if (action === "copy") {
				await copyResults(false);
			} else {
				const blob =
					action === "pdf"
						? await (await import("../../lib/quiz/export/pdf")).generateQuizPdf(
								summary,
								t,
								locale,
								pdfDisplayName,
							)
						: await (await import("../../lib/quiz/export/png")).generateQuizPng(
								summary,
								t,
							);
				if (!dialog.current?.open) return;
				setFeedback({
					message: action === "pdf" ? copy.startedPdf : copy.startedPng,
					file: downloadBlob(blob, locale, action),
				});
			}
		} catch (error) {
			if (!dialog.current?.open) return;
			const message =
				error instanceof UnsupportedNameError
					? copy.unsupportedName
					: action === "copyLink"
						? error instanceof UnauthenticatedError
							? copy.sessionExpired
							: copy.linkFailed
						: copy.failed;
			setFeedback({ message, error: true });
		} finally {
			setBusy(undefined);
		}
	}

	return (
		<dialog
			ref={dialog}
			aria-labelledby={id}
			aria-describedby={`${id}-description`}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onPointerDown={(event) => {
				fromBackdrop.current = event.target === event.currentTarget;
			}}
			onPointerUp={(event) => {
				if (fromBackdrop.current && event.target === event.currentTarget)
					onClose();
			}}
			className="fixed inset-0 mt-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-surface font-sans text-text shadow-xl backdrop:bg-menu-backdrop backdrop:backdrop-blur-sm sm:m-auto sm:max-w-[480px] sm:rounded-campus"
		>
			<div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-7">
				<div className="flex items-start justify-between gap-3">
					<h2
						id={id}
						tabIndex={-1}
						className="pt-1 font-display text-3xl font-semibold focus:outline-none"
					>
						{copy.title}
					</h2>
					<button
						type="button"
						onClick={onClose}
						aria-label={copy.close}
						className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf hover:bg-alt focus-visible:outline-2"
					>
						<Icon name="close" />
					</button>
				</div>
				<p id={`${id}-description`} className="mb-5 text-sm text-muted">
					{copy.description}
				</p>
				<div className="flex flex-col gap-3">
					{visibleActions.map(([action, icon, description]) => (
						<div
							key={action}
							className={
								action === "pdf" ? "mt-1 border-t border-sage pt-4" : undefined
							}
						>
							<button
								type="button"
								aria-disabled={!!busy}
								aria-busy={busy === action}
								onClick={() => run(action)}
								className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-leaf border-[1.5px] border-sage px-4 py-3 text-left hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2 active:bg-sage aria-disabled:cursor-wait aria-disabled:opacity-70"
							>
								{busy === action ? (
									<span
										aria-hidden="true"
										className="size-6 shrink-0 rounded-full border-2 border-muted border-r-transparent motion-safe:animate-spin"
									/>
								) : (
									<Icon name={icon} className="text-muted" />
								)}
								<span>
									<span className="block font-bold">{copy[action]}</span>
									<span className="block text-sm text-muted">
										{copy[description]}
									</span>
								</span>
							</button>
						</div>
					))}
				</div>
				<div role="status" className="mt-4 text-sm font-bold empty:mt-0">
					{busy === "copyLink"
						? copy.preparingLink
						: busy === "pdf"
							? copy.preparingPdf
							: busy === "png"
								? copy.preparingPng
								: !feedback?.error && feedback?.message}
				</div>
				{feedback?.error && (
					<p role="alert" className="mt-4 text-sm font-bold text-danger">
						{feedback.message}
					</p>
				)}
				{feedback?.manualText && (
					<textarea
						readOnly
						aria-label={feedback.manualLabel ?? copy.copyManually}
						rows={feedback.manualText.includes("\n") ? 5 : 2}
						value={feedback.manualText}
						onFocus={(event) => event.target.select()}
						className="mt-2 w-full rounded-leaf border border-sage bg-bg p-3"
					/>
				)}
				{file && (
					<a
						className="inline-flex min-h-11 items-center text-muted underline"
						href={file.url}
						download={file.filename}
					>
						{copy.openFile}
					</a>
				)}
				<p className="mt-4 text-sm text-muted">
					{pdfDisplayName ? copy.namedPdf : copy.anonymous}
				</p>
			</div>
		</dialog>
	);
}
