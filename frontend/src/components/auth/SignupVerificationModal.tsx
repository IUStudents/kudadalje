import { useEffect, useId, useRef, useState } from "react";
import { resendVerification } from "../../lib/api";
import type { Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { outline } from "../ui/ConfirmationDialog";
import { card, submitButton } from "../ui/FormField";

export type VerificationDelivery = "sent" | "failed";

export default function SignupVerificationModal({
	email,
	delivery,
	copy,
	onGoToLogin,
	onClose,
}: {
	email: string;
	delivery: VerificationDelivery;
	copy: Translations<"auth">["auth"]["verification"];
	onGoToLogin: () => void;
	onClose: () => void;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	const resendPendingRef = useRef(false);
	const titleId = useId();
	const bodyId = useId();
	const [resendPending, setResendPending] = useState(false);
	const [resendAccepted, setResendAccepted] = useState(false);
	const sent = delivery === "sent";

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

	async function handleResend() {
		if (resendPendingRef.current) return;
		resendPendingRef.current = true;
		setResendPending(true);
		setResendAccepted(false);
		try {
			await resendVerification(email);
		} catch {
			// The endpoint is enumeration-safe, so failures read the same as success.
		} finally {
			resendPendingRef.current = false;
			setResendPending(false);
			setResendAccepted(true);
		}
	}

	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			aria-describedby={bodyId}
			onCancel={(event) => {
				event.preventDefault();
				if (!resendPending) onClose();
			}}
			className={`${card} fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-40px)] max-w-md overflow-y-auto text-text shadow-xl backdrop:bg-menu-backdrop backdrop:backdrop-blur-sm`}
		>
			<span
				aria-hidden="true"
				className={`grid size-14 place-items-center rounded-full ${
					sent ? "bg-alt text-text" : "bg-danger/10 text-danger"
				}`}
			>
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-7"
				>
					<rect x="3" y="5" width="18" height="14" rx="2" />
					<path d="m3 7 9 6 9-6" />
				</svg>
			</span>
			<h2 id={titleId} className="mt-4 font-display text-3xl font-semibold">
				{sent ? copy.modalTitleSent : copy.modalTitleFailed}
			</h2>
			<p id={bodyId} className="mt-3 wrap-anywhere text-text">
				{formatMessage(sent ? copy.modalSentBody : copy.modalFailedBody, {
					email,
				})}
			</p>
			<p className="mt-2 text-sm text-muted">{copy.modalHint}</p>
			<button
				type="button"
				disabled={resendPending}
				onClick={() => void handleResend()}
				className={`${outline} mt-5 disabled:opacity-60`}
			>
				{resendPending ? copy.resendPending : copy.modalResend}
			</button>
			<p
				role="status"
				className="mt-3 min-h-5 text-sm font-semibold text-success"
			>
				{resendAccepted ? copy.resendAccepted : null}
			</p>
			<div className="mt-6 flex flex-wrap justify-end gap-3">
				<button
					type="button"
					disabled={resendPending}
					onClick={onClose}
					className={outline}
				>
					{copy.modalClose}
				</button>
				<button
					type="button"
					onClick={onGoToLogin}
					className={`${submitButton} sm:w-auto`}
				>
					{copy.modalGoToLogin}
				</button>
			</div>
		</dialog>
	);
}
