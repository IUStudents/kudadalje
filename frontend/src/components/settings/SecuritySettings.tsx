import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
	ApiNetworkError,
	getSettingsTab,
	revokeAllSettingsSessions,
	revokeSettingsSession,
	type SettingsSecurity,
	UnauthenticatedError,
} from "../../lib/api";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { Icon } from "../ui/Icon";
import {
	Dialog,
	type DialogOptions,
	danger,
	grid,
	outline,
	Panel,
} from "./Controls";

const localeRoute = getRouteApi("/{-$locale}");

export default function SecuritySettings({
	data,
	onSaved,
	onSessionEnded,
	onAuthFailure,
}: {
	data: SettingsSecurity;
	onSaved: (data: SettingsSecurity) => void;
	onSessionEnded: () => void;
	onAuthFailure: () => void;
}) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"settings" | "profile">;
	} | null>(null);
	const [dialog, setDialog] = useState<DialogOptions>();
	const [error, setError] = useState<string>();
	const revokeMutation = useMutation({ mutationFn: revokeSettingsSession });
	const allMutation = useMutation({ mutationFn: revokeAllSettingsSessions });

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["settings", "profile"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((cause: unknown) => {
				if (active)
					console.error("Failed to load security translations", cause);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	if (!loaded || loaded.locale !== locale) return null;
	const { settings: t } = loaded.t;
	function revoke(id: string) {
		setError(undefined);
		revokeMutation.mutate(id, {
			onSuccess: async () => {
				try {
					const next = await getSettingsTab("security");
					onSaved(next);
				} catch (cause) {
					if (cause instanceof UnauthenticatedError) return onAuthFailure();
					setError(
						cause instanceof ApiNetworkError ? t.networkError : t.saveError,
					);
				}
			},
			onError: (cause) => {
				if (cause instanceof UnauthenticatedError) return onAuthFailure();
				setError(
					cause instanceof ApiNetworkError ? t.networkError : t.saveError,
				);
			},
		});
	}

	function confirmRevoke(id?: string) {
		if (id) {
			const session = data.sessions.find((item) => item.id === id);
			if (!session || session.current) return;
			setDialog({
				title: t.device,
				confirm: t.device,
				body: `${session.device}${session.location ? ` · ${session.location}` : ""}`,
				onConfirm: () => revoke(id),
			});
			return;
		}
		setDialog({
			title: `${t.everywhere}?`,
			confirm: t.everywhere,
			destructive: true,
			body: t.everywhereText,
			onConfirm: () =>
				allMutation.mutate(undefined, {
					onSuccess: onSessionEnded,
					onError: (cause) => {
						if (cause instanceof UnauthenticatedError) return onAuthFailure();
						setError(
							cause instanceof ApiNetworkError ? t.networkError : t.saveError,
						);
					},
				}),
		});
	}

	return (
		<>
			<div className={grid}>
				<Panel title={t.twoFactor}>
					<strong className="self-start rounded-full bg-alt px-3 py-1 text-xs">
						{t.unavailable}
					</strong>
					<p className="text-muted">{t.factorText}</p>
					{(["app", "code"] as const).map((key) => (
						<button
							key={key}
							type="button"
							disabled
							className={`${outline} min-h-14 justify-between border-sage bg-bg text-left disabled:cursor-default disabled:opacity-60`}
						>
							{t[key]} <Icon name="arrow-right" className="size-5" />
						</button>
					))}
					<p className="text-sm text-muted">{t.unavailableText}</p>
				</Panel>
				<Panel title={t.sessions} className="lg:col-start-2 lg:row-span-2">
					<p className="text-muted">{t.sessionsText}</p>
					{data.sessions.map((session) => (
						<article
							key={session.id}
							className="grid gap-2 rounded-leaf border-[1.5px] border-sage bg-bg p-4"
						>
							<h3 className="font-bold">{session.device}</h3>
							{session.location && (
								<p className="text-sm text-muted">{session.location}</p>
							)}
							<p className="text-sm font-bold text-muted">
								{session.current
									? t.current
									: new Date(session.lastActivityAt).toLocaleString(locale)}
							</p>
							{!session.current && (
								<button
									type="button"
									className={`${outline} justify-self-start`}
									aria-label={`${t.device} · ${session.device}`}
									onClick={() => confirmRevoke(session.id)}
								>
									{t.device}
								</button>
							)}
						</article>
					))}
					<div className="mt-auto border-t border-sage pt-5">
						<p className="mb-5 text-sm text-muted">{t.everywhereText}</p>
						<button
							className={danger}
							type="button"
							onClick={() => confirmRevoke()}
							disabled={!data.canRevokeAll || allMutation.isPending}
						>
							{t.everywhere}
						</button>
					</div>
				</Panel>
				<Panel title={t.history}>
					<p className="text-muted">{t.historyText}</p>
					<ul className="divide-y divide-sage border-t border-sage">
						{data.recentLoginEvents.map((event) => (
							<li
								key={`${event.eventAt}-${event.eventType}-${event.device ?? "unknown"}`}
								className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
							>
								<div>
									<strong>{event.eventType}</strong>
									<p className="text-muted">
										{event.device ?? t.unknownDevice}
										{event.location ? ` · ${event.location}` : ""}
									</p>
								</div>
								<time dateTime={event.eventAt}>
									{new Date(event.eventAt).toLocaleString(locale)}
								</time>
							</li>
						))}
					</ul>
				</Panel>
			</div>
			{error && (
				<p role="alert" className="mt-4 text-sm font-semibold text-danger">
					{error}
				</p>
			)}
			{dialog && (
				<Dialog
					options={{
						...dialog,
						busy: revokeMutation.isPending || allMutation.isPending,
					}}
					onClose={() => setDialog(undefined)}
				/>
			)}
		</>
	);
}
