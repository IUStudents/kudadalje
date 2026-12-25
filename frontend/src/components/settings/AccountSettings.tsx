import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import {
	ApiError,
	ApiNetworkError,
	changePassword,
	deactivateSettingsAccount,
	deleteSettingsAccount,
	exportSettings,
	patchAccountSettings,
	type SettingsAccount,
	UnauthenticatedError,
} from "../../lib/api";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { ErrorSlot } from "../ui/FormField";
import {
	caption,
	Dialog,
	type DialogOptions,
	danger,
	grid,
	input,
	outline,
	Panel,
	Save,
} from "./Controls";

const localeRoute = getRouteApi("/{-$locale}");
const visibilities = ["public", "members"] as const;

export default function AccountSettings({
	data,
	onSaved,
	onSessionEnded,
	onAuthFailure,
}: {
	data: SettingsAccount;
	onSaved: (data: SettingsAccount) => void;
	onSessionEnded: () => void;
	onAuthFailure: () => void;
}) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"settings" | "auth">;
	} | null>(null);
	const [visibility, setVisibility] = useState(data.visibility);
	const [email, setEmail] = useState(data.email);
	const [editing, setEditing] = useState(false);
	const [invalid, setInvalid] = useState(false);
	const [saved, setSaved] = useState(false);
	const [error, setError] = useState<string>();
	const [dialog, setDialog] = useState<DialogOptions>();
	const [passwordOpen, setPasswordOpen] = useState(false);
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [passwordError, setPasswordError] = useState<string>();
	const passwordDialog = useRef<HTMLDialogElement>(null);
	const accountMutation = useMutation({ mutationFn: patchAccountSettings });
	const passwordMutation = useMutation({ mutationFn: changePassword });
	const deactivateMutation = useMutation({
		mutationFn: deactivateSettingsAccount,
	});
	const deleteMutation = useMutation({ mutationFn: deleteSettingsAccount });

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["settings", "auth"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((cause: unknown) => {
				if (active) console.error("Failed to load account translations", cause);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	useEffect(() => {
		setVisibility(data.visibility);
		setEmail(data.email);
		setEditing(false);
		setSaved(false);
		setError(undefined);
	}, [data]);

	useEffect(() => {
		if (passwordOpen) passwordDialog.current?.showModal();
	}, [passwordOpen]);

	if (!loaded || loaded.locale !== locale) return null;
	const { settings: t, auth } = loaded.t;
	const dirty =
		visibility !== data.visibility || email.trim().toLowerCase() !== data.email;
	const mutationError = (cause: unknown) =>
		cause instanceof ApiError && cause.status === 409
			? t.emailConflict
			: cause instanceof ApiNetworkError
				? t.networkError
				: t.saveError;

	function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const field =
			event.currentTarget.querySelector<HTMLInputElement>("input[type=email]");
		if (editing && field && !field.validity.valid) {
			setInvalid(true);
			field.focus();
			return;
		}
		setError(undefined);
		accountMutation.mutate(
			{
				...(visibility !== data.visibility ? { visibility } : {}),
				...(email.trim().toLowerCase() !== data.email
					? { requestedEmail: email.trim().toLowerCase() }
					: {}),
			},
			{
				onSuccess: (next) => {
					onSaved(next);
					setEmail(next.email);
					setVisibility(next.visibility);
					setEditing(false);
					setSaved(true);
				},
				onError: (cause) => {
					if (cause instanceof UnauthenticatedError) return onAuthFailure();
					setError(mutationError(cause));
				},
			},
		);
	}

	function download() {
		void exportSettings()
			.then((csv) => {
				const url = URL.createObjectURL(
					new Blob([csv], { type: "text/csv;charset=utf-8" }),
				);
				const link = document.createElement("a");
				link.href = url;
				link.download = "kudadalje-settings.csv";
				link.click();
				setTimeout(() => URL.revokeObjectURL(url), 1000);
			})
			.catch((cause: unknown) => {
				if (cause instanceof UnauthenticatedError) return onAuthFailure();
				setError(mutationError(cause));
			});
	}

	function confirmLifecycle(mode: "delete" | "deactivate") {
		const mutation = mode === "delete" ? deleteMutation : deactivateMutation;
		setDialog({
			title: `${t[mode]}?`,
			confirm: t[mode],
			destructive: mode === "delete",
			body: mode === "delete" ? t.deleteText : t.deactivateText,
			keepOpen: true,
			busy: mutation.isPending,
			error: mutation.isError ? t.saveError : undefined,
			onConfirm: () =>
				mutation.mutate(undefined, {
					onSuccess: onSessionEnded,
					onError: (cause) => {
						if (cause instanceof UnauthenticatedError) return onAuthFailure();
						setDialog(
							(current) => current && { ...current, error: t.saveError },
						);
					},
				}),
		});
	}

	function submitPassword(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (newPassword !== confirmPassword) {
			setPasswordError(t.passwordMismatch);
			return;
		}
		setPasswordError(undefined);
		passwordMutation.mutate(
			{ currentPassword, newPassword, revokeOtherSessions: true },
			{
				onSuccess: () => {
					setPasswordOpen(false);
					setCurrentPassword("");
					setNewPassword("");
					setConfirmPassword("");
					setSaved(true);
				},
				onError: (cause) => {
					if (cause instanceof UnauthenticatedError) return onAuthFailure();
					setPasswordError(mutationError(cause));
				},
			},
		);
	}

	return (
		<>
			<form noValidate onSubmit={save}>
				<div className={grid}>
					<Panel title={t.visibility}>
						<fieldset className="grid gap-3">
							<legend className="mb-4 text-muted">{t.who}</legend>
							{visibilities.map((value) => (
								<label
									key={value}
									className="flex min-h-16 cursor-pointer items-center gap-3 rounded-leaf border-[1.5px] border-sage p-3 has-checked:border-muted has-checked:bg-bg focus-within:outline-2"
								>
									<input
										type="radio"
										name="visibility"
										className="size-5 shrink-0 accent-text"
										checked={visibility === value}
										onChange={() => {
											setVisibility(value);
											setSaved(false);
										}}
									/>
									<span>
										<strong className="block">{t[value]}</strong>
										<span className="text-sm text-muted">
											{t[`${value}Text`]}
										</span>
									</span>
								</label>
							))}
						</fieldset>
					</Panel>
					<Panel title={t.credentials}>
						{editing ? (
							<div>
								<label className={caption}>
									{t.email}
									<input
										type="email"
										autoComplete="email"
										required
										maxLength={254}
										value={email}
										className={input}
										aria-invalid={invalid}
										aria-describedby="email-message"
										onChange={(event) => {
											setEmail(event.target.value);
											setInvalid(false);
											setSaved(false);
										}}
									/>
								</label>
								<ErrorSlot id="email-message">
									{invalid ? auth.emailError : undefined}
								</ErrorSlot>
								{data.pendingEmail && (
									<p className="mb-3 text-sm text-muted">
										{t.emailPending} {data.pendingEmail.address}
									</p>
								)}
								<button
									className={outline}
									type="button"
									onClick={() => {
										setEditing(false);
										setInvalid(false);
										setEmail(data.email);
									}}
								>
									{t.cancel}
								</button>
							</div>
						) : (
							<div>
								<p className={caption}>{t.email}</p>
								<p className="mt-1 mb-3 wrap-anywhere font-medium">{email}</p>
								{data.pendingEmail && (
									<p className="mb-3 text-sm text-muted">
										{t.emailPending} {data.pendingEmail.address}
									</p>
								)}
								<button
									type="button"
									className={outline}
									onClick={() => {
										setEditing(true);
										setSaved(false);
									}}
								>
									{t.changeEmail}
								</button>
							</div>
						)}
						<div className="border-t border-sage pt-4">
							<p className={caption}>{t.password}</p>
							<p aria-hidden="true" className="mb-3 tracking-widest">
								••••••••••
							</p>
							<button
								type="button"
								className={outline}
								onClick={() => setPasswordOpen(true)}
							>
								{t.changePassword}
							</button>
						</div>
					</Panel>
					<Panel title={t.data}>
						<p className="text-muted">{t.dataText}</p>
						<button
							type="button"
							onClick={download}
							className={`${outline} mt-auto sm:self-start`}
						>
							{t.export}
						</button>
					</Panel>
					<Panel title={t.manage}>
						{(["deactivate", "delete"] as const).map((mode) => (
							<div
								key={mode}
								className="flex flex-wrap items-center gap-4 last:border-t last:border-sage last:pt-4"
							>
								<p className="grow basis-52 text-sm text-muted">
									{mode === "delete" ? t.deleteText : t.deactivateText}
								</p>
								<button
									type="button"
									className={mode === "delete" ? danger : outline}
									onClick={() => confirmLifecycle(mode)}
								>
									{t[mode]}
								</button>
							</div>
						))}
					</Panel>
				</div>
				<Save
					saved={saved}
					disabled={!dirty || accountMutation.isPending}
					error={error}
				/>
			</form>
			{dialog && (
				<Dialog options={dialog} onClose={() => setDialog(undefined)} />
			)}
			{passwordOpen && (
				<dialog
					ref={passwordDialog}
					className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-40px)] max-w-md rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text shadow-xl backdrop:bg-menu-backdrop lg:p-8"
					onClose={() => setPasswordOpen(false)}
				>
					<form onSubmit={submitPassword}>
						<h2 className="font-display text-3xl font-semibold">
							{t.changePassword}
						</h2>
						<div className="mt-5 grid gap-4">
							<label className={caption}>
								{t.currentPassword}
								<input
									required
									type="password"
									autoComplete="current-password"
									className={input}
									value={currentPassword}
									onChange={(event) => setCurrentPassword(event.target.value)}
								/>
							</label>
							<label className={caption}>
								{t.newPassword}
								<input
									required
									type="password"
									autoComplete="new-password"
									className={input}
									value={newPassword}
									onChange={(event) => setNewPassword(event.target.value)}
								/>
							</label>
							<label className={caption}>
								{t.confirmPassword}
								<input
									required
									type="password"
									autoComplete="new-password"
									className={input}
									value={confirmPassword}
									onChange={(event) => setConfirmPassword(event.target.value)}
								/>
							</label>
							<ErrorSlot id="password-error">{passwordError}</ErrorSlot>
						</div>
						<div className="mt-5 flex justify-end gap-3">
							<button
								type="button"
								className={outline}
								onClick={() => setPasswordOpen(false)}
							>
								{t.cancel}
							</button>
							<button
								type="submit"
								disabled={passwordMutation.isPending}
								className="min-h-11 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text disabled:opacity-50"
							>
								{t.save}
							</button>
						</div>
					</form>
				</dialog>
			)}
		</>
	);
}
