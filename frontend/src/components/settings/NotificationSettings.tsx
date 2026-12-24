import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
	ApiError,
	ApiNetworkError,
	patchNotificationSettings,
	type SettingsNotifications,
	UnauthenticatedError,
} from "../../lib/api";
import { ErrorSlot } from "../ui/FormField";
import {
	caption,
	grid,
	input,
	Panel,
	Save,
	useSettingsTranslations,
} from "./Controls";

const categories = [
	"logins",
	"updates",
	"marketing",
	"mentions",
	"universities",
] as const;

export default function NotificationSettings({
	data,
	onSaved,
	onAuthFailure,
}: {
	data: SettingsNotifications;
	onSaved: (data: SettingsNotifications) => void;
	onAuthFailure: () => void;
}) {
	const translations = useSettingsTranslations();
	const [draft, setDraft] = useState(data);
	const [saved, setSaved] = useState(false);
	const [invalid, setInvalid] = useState(false);
	const [error, setError] = useState<string>();
	const mutation = useMutation({ mutationFn: patchNotificationSettings });

	useEffect(() => {
		setDraft(data);
		setSaved(false);
		setError(undefined);
	}, [data]);

	if (!translations) return null;
	const t = translations;
	const dirty =
		draft.enabled !== data.enabled ||
		draft.logins !== data.logins ||
		draft.updates !== data.updates ||
		draft.marketing !== data.marketing ||
		draft.mentions !== data.mentions ||
		draft.universities !== data.universities ||
		draft.quiet !== data.quiet ||
		draft.from !== data.from ||
		draft.until !== data.until;

	function change(patch: Partial<SettingsNotifications>) {
		setDraft((current) => ({ ...current, ...patch }));
		setSaved(false);
		setInvalid(false);
		setError(undefined);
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
					onChange={(event) => change({ [key]: event.target.checked })}
					className="h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-muted bg-bg p-1 before:block before:size-[17px] before:rounded-full before:bg-muted before:transition-transform checked:bg-btn-primary-bg checked:before:translate-x-5 checked:before:bg-btn-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default motion-reduce:before:transition-none"
				/>
			</label>
		);
	}
	function save(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (draft.enabled && draft.quiet && draft.from === draft.until) {
			setInvalid(true);
			event.currentTarget
				.querySelector<HTMLInputElement>("input[type=time]")
				?.focus();
			return;
		}
		setError(undefined);
		mutation.mutate(
			{
				enabled: draft.enabled,
				logins: draft.logins,
				updates: draft.updates,
				marketing: draft.marketing,
				mentions: draft.mentions,
				universities: draft.universities,
				quiet: draft.quiet,
				from: draft.from,
				until: draft.until,
			},
			{
				onSuccess: (next) => {
					onSaved(next);
					setDraft(next);
					setSaved(true);
				},
				onError: (cause) => {
					if (cause instanceof UnauthenticatedError) return onAuthFailure();
					setError(
						cause instanceof ApiError && cause.status === 400
							? t.timeError
							: cause instanceof ApiNetworkError
								? t.networkError
								: t.saveError,
					);
				},
			},
		);
	}
	return (
		<form onSubmit={save}>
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
						{(["from", "until"] as const).map((key) => (
							<label key={key} className={`${caption} min-w-0`}>
								{t[key]}
								<span
									className={`${input} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-text has-disabled:opacity-60`}
								>
									<input
										className="grid h-full w-full min-w-0 grid-cols-[1fr_auto] items-center bg-transparent p-0 focus:outline-none"
										type="time"
										required
										disabled={!draft.enabled || !draft.quiet}
										value={draft[key]}
										aria-invalid={invalid}
										aria-describedby="time-error"
										onChange={(event) => change({ [key]: event.target.value })}
									/>
								</span>
							</label>
						))}
					</div>
					<ErrorSlot id="time-error">
						{invalid ? t.timeError : undefined}
					</ErrorSlot>
					<div className="border-t border-sage pt-5">
						<p className="font-bold">{data.effectiveTimeZone}</p>
						<p className="text-sm text-muted">{t.zoneHint}</p>
					</div>
				</Panel>
			</div>
			<Save
				saved={saved}
				disabled={!dirty || mutation.isPending}
				error={error}
			/>
		</form>
	);
}
