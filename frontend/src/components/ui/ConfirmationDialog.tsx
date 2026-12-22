import { type ReactNode, useEffect, useId, useRef } from "react";
import { card, focus, submitButton } from "./FormField";
export const outline = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-leaf border-[1.5px] border-muted px-4 py-2 text-sm font-bold text-muted hover:bg-alt ${focus}`;
export const danger = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf bg-danger px-5 py-2 font-bold text-surface hover:brightness-95 ${focus}`;
export type DialogOptions = {
	title: string;
	body: ReactNode;
	busy?: boolean;
	error?: string;
	keepOpen?: boolean;
	confirm?: string;
	destructive?: boolean;
	onConfirm?: () => void;
};
export function ConfirmationDialog({
	dismiss,
	options,
	onClose,
}: {
	dismiss: string;
	options: DialogOptions;
	onClose: () => void;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	const id = useId();
	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		const trigger = document.activeElement;
		const before = document.documentElement.style.overflow;
		document.documentElement.style.overflow = "hidden";
		dialog.showModal();
		dialog.querySelector("button")?.focus();
		return () => {
			dialog.close();
			document.documentElement.style.overflow = before;
			if (trigger instanceof HTMLElement && trigger.isConnected)
				trigger.focus();
		};
	}, []);

	return (
		<dialog
			ref={ref}
			aria-labelledby={id}
			aria-describedby={`${id}-body`}
			onCancel={(e) => {
				e.preventDefault();
				if (!options.busy) onClose();
			}}
			className={
				card +
				" fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-40px)] max-w-md overflow-y-auto text-text shadow-xl backdrop:bg-menu-backdrop backdrop:backdrop-blur-sm"
			}
		>
			<h2 id={id} className="font-display text-3xl font-semibold">
				{options.title}
			</h2>
			<p id={`${id}-body`} className="my-5 wrap-anywhere text-muted">
				{options.body}
			</p>
			{options.error && (
				<p role="alert" className="mb-4 text-danger">
					{options.error}
				</p>
			)}
			<div className="flex flex-wrap justify-end gap-3">
				<button
					type="button"
					disabled={options.busy}
					className={outline}
					onClick={onClose}
				>
					{dismiss}
				</button>
				{options.confirm && (
					<button
						type="button"
						disabled={options.busy}
						className={
							options.destructive ? danger : `${submitButton} sm:w-auto`
						}
						onClick={() => {
							if (!options.keepOpen) onClose();
							options.onConfirm?.();
						}}
					>
						{options.confirm}
					</button>
				)}
			</div>
		</dialog>
	);
}
