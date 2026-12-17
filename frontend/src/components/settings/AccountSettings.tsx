import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getActivity, resolveBookmark } from "../../lib/activity";
import { type DemoAccount, visibilities } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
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

export default function AccountSettings({ account }: { account: DemoAccount }) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"settings" | "auth">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["settings", "auth"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active) console.error("Failed to load account translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	const { update, logout, accounts } = useDemoSession();
	const navigate = useNavigate();
	const [visibility, setVisibility] = useState(account.visibility);
	const [email, setEmail] = useState(account.email);
	const [editing, setEditing] = useState(false);
	const [invalid, setInvalid] = useState(false);
	const [saved, setSaved] = useState(false);
	const [dialog, setDialog] = useState<DialogOptions>();

	if (loaded?.locale !== locale) return null;
	const { settings: t, auth } = loaded.t;

	function download() {
		const { profile, language, timeZone, bookmarks, notifications, latest } =
			account;
		const data = {
			profile,
			email: account.email,
			visibility: account.visibility,
			language,
			timeZone,
			notifications,
			latest,
			bookmarks: bookmarks.map((key) => resolveBookmark(key, locale)),
			...getActivity(profile.username, accounts),
		};
		const url = URL.createObjectURL(
			new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
		);
		const a = document.createElement("a");
		a.href = url;
		a.download = `kudadalje-${profile.username}.json`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
	function confirm(mode: "delete" | "deactivate") {
		setDialog({
			title: `${t[mode]}?`,
			confirm: t[mode],
			destructive: mode === "delete",
			body: mode === "delete" ? t.deleteText : t.deactivateText,
			onConfirm: () => {
				logout(mode);
				void navigate({
					to: "/{-$locale}/login",
					params: { locale: locale === "en" ? "en" : undefined },
					replace: true,
				});
			},
		});
	}
	return (
		<>
			<form
				noValidate
				onSubmit={(e) => {
					e.preventDefault();
					const field =
						e.currentTarget.querySelector<HTMLInputElement>(
							"input[type=email]",
						);
					if (field && !field.validity.valid) {
						setInvalid(true);
						field.focus();
						return;
					}
					update((a) => ({ ...a, email: email.trim(), visibility }));
					setEditing(false);
					setSaved(true);
				}}
			>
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
										autoComplete="off"
										required
										maxLength={254}
										value={email}
										className={input}
										aria-invalid={invalid}
										aria-describedby="email-message"
										onChange={(e) => {
											setEmail(e.target.value);
											setInvalid(false);
											setSaved(false);
										}}
									/>
								</label>
								<ErrorSlot id="email-message">
									{invalid ? auth.emailError : undefined}
								</ErrorSlot>
								<button
									className={outline}
									type="button"
									onClick={() => {
										setEditing(false);
										setInvalid(false);
										setEmail(account.email);
									}}
								>
									{t.cancel}
								</button>
							</div>
						) : (
							<div>
								<p className={caption}>{t.email}</p>
								<p className="mt-1 mb-3 wrap-anywhere font-medium">{email}</p>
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
								onClick={() =>
									setDialog({
										title: t.changePassword,
										body: `${t.passwordText} ${t.previewOnly}`,
									})
								}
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
									onClick={() => confirm(mode)}
								>
									{t[mode]}
								</button>
							</div>
						))}
					</Panel>
				</div>
				<Save saved={saved} />
			</form>
			{dialog && (
				<Dialog options={dialog} onClose={() => setDialog(undefined)} />
			)}
		</>
	);
}
