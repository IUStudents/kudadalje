import { useState } from "react";
import { categories, type DemoAccount } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import { ErrorSlot } from "../ui/FormField";
import {
	caption,
	grid,
	input,
	Panel,
	Save,
	useSettingsTranslations,
} from "./Controls";

export default function NotificationSettings({
	account,
}: {
	account: DemoAccount;
}) {
	const translations = useSettingsTranslations();
	const [draft, setDraft] = useState(account.notifications);
	const [saved, setSaved] = useState(false);
	const [invalid, setInvalid] = useState(false);
	const { update } = useDemoSession();
	if (!translations) return null;
	const t = translations;

	function change(patch: Partial<typeof draft>) {
		setDraft({ ...draft, ...patch });
		setSaved(false);
		setInvalid(false);
	}
	function toggle(key: (typeof categories)[number] | "enabled" | "quiet") {
		return (
			<label
				key={key}
				className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2 font-medium has-disabled:cursor-default has-disabled:opacity-60"
			>
				{t[key]}
				<input
					type="checkbox"
					role="switch"
					aria-checked={draft[key]}
					checked={draft[key]}
					disabled={key !== "enabled" && !draft.enabled}
					onChange={(e) => change({ [key]: e.target.checked })}
					className="h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-muted bg-bg p-1 before:block before:size-[17px] before:rounded-full before:bg-muted before:transition-transform checked:bg-btn-primary-bg checked:before:translate-x-5 checked:before:bg-btn-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default motion-reduce:before:transition-none"
				/>
			</label>
		);
	}
	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				if (draft.enabled && draft.quiet && draft.from === draft.until) {
					setInvalid(true);
					e.currentTarget
						.querySelector<HTMLInputElement>("input[type=time]")
						?.focus();
					return;
				}
				const notifications = {
					...draft,
					from: draft.from || account.notifications.from,
					until: draft.until || account.notifications.until,
				};
				setDraft(notifications);
				update((a) => ({ ...a, notifications }));
				setSaved(true);
			}}
		>
			<div className={grid}>
				<Panel title={t.emails}>
					{toggle("enabled")}
					<p className="text-sm text-muted" role="status">
						{draft.enabled ? t.always : t.paused}
					</p>
					<div className="divide-y divide-sage border-t border-sage">
						{categories.map(toggle)}
					</div>
				</Panel>
				<Panel title={t.quietHours}>
					{toggle("quiet")}
					<p className="text-sm text-muted">
						{draft.enabled ? t.quietText : t.disabled}
					</p>
					<div className="grid grid-cols-2 gap-3">
						{(["from", "until"] as const).map((k) => (
							<label key={k} className={`${caption} min-w-0`}>
								{t[k]}
								{/* iOS can add padding to the width of a full-width time input. */}
								<span
									className={`${input} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-text has-disabled:opacity-60`}
								>
									<input
										className="grid h-full w-full min-w-0 grid-cols-[1fr_auto] items-center bg-transparent p-0 focus:outline-none"
										type="time"
										required
										disabled={!draft.enabled || !draft.quiet}
										value={draft[k]}
										aria-invalid={invalid}
										aria-describedby="time-error"
										onChange={(e) => change({ [k]: e.target.value })}
									/>
								</span>
							</label>
						))}
					</div>
					<ErrorSlot id="time-error">
						{invalid ? t.timeError : undefined}
					</ErrorSlot>
					<div className="border-t border-sage pt-5">
						<p className="font-bold">{account.timeZone}</p>
						<p className="text-sm text-muted">{t.zoneHint}</p>
					</div>
				</Panel>
			</div>
			<Save saved={saved} />
		</form>
	);
}
