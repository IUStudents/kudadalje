import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type DemoAccount, day, devices } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format";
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
	account,
}: {
	account: DemoAccount;
}) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"settings" | "profile">;
	} | null>(null);
	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["settings", "profile"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load security translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);
	const { update, logout } = useDemoSession();
	const navigate = useNavigate();
	const [dialog, setDialog] = useState<DialogOptions>();
	const date = new Intl.DateTimeFormat(locale, {
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
		timeZone: account.timeZone,
	});
	if (loaded?.locale !== locale) return null;
	const { settings: t, profile } = loaded.t;

	function end(id?: string) {
		const device = devices.find((d) => d.id === id);
		setDialog({
			title: `${device ? t.device : t.everywhere}?`,
			confirm: device ? profile.logOut : t.everywhere,
			destructive: !device,
			body: device
				? formatMessage(t.deviceText, {
						device: device.name,
						city: device.location,
					})
				: t.everywhereText,
			onConfirm: () => {
				if (id && id !== "desktop") {
					update((a) => ({
						...a,
						sessions: a.sessions.filter((s) => s !== id),
					}));
					return;
				}
				logout(id ? "current" : "all");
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
			<div className={grid}>
				<Panel title={t.twoFactor}>
					<strong className="self-start rounded-full bg-alt px-3 py-1 text-xs">
						{t.recommended}
					</strong>
					<p className="text-muted">{t.factorText}</p>
					{(["app", "code"] as const).map((key) => (
						<button
							key={key}
							type="button"
							className={
								outline +
								" min-h-14 justify-between border-sage bg-bg text-left"
							}
							onClick={() =>
								setDialog({
									title: t[key],
									body: `${t[`${key}Text`]} ${t.previewOnly}`,
								})
							}
						>
							{t[key]}
							<Icon name="arrow-right" className="size-5" />
						</button>
					))}
					<p className="text-sm text-muted">{t.previewOnly}</p>
				</Panel>
				<Panel title={t.sessions} className="lg:col-start-2 lg:row-span-2">
					<p className="text-muted">{t.sessionsText}</p>
					{account.sessions.map((id) => {
						const device = devices.find((d) => d.id === id);
						if (!device) return null;
						const last = account.history.find((h) => h.device === id);
						return (
							<article
								key={id}
								className="grid gap-2 rounded-leaf border-[1.5px] border-sage bg-bg p-4"
							>
								<h3 className="font-bold">{device.name}</h3>
								<p className="text-sm text-muted">
									{device.location} · {device.ip}
								</p>
								<p className="text-sm font-bold text-muted">
									{id === "desktop"
										? t.current
										: last && date.format(last.time)}
								</p>
								<button
									type="button"
									className={`${outline} justify-self-start`}
									aria-label={`${t.device} · ${device.name}`}
									onClick={() => end(id)}
								>
									{t.device}
								</button>
							</article>
						);
					})}
					<div className="mt-auto border-t border-sage pt-5">
						<p className="mb-5 text-sm text-muted">{t.everywhereText}</p>
						<button className={danger} type="button" onClick={() => end()}>
							{t.everywhere}
						</button>
					</div>
				</Panel>
				<Panel title={t.history}>
					<p className="text-muted">{t.historyText}</p>
					<ul className="divide-y divide-sage border-t border-sage">
						{account.history
							.filter((h) => h.time > Date.now() - 30 * day)
							.map((h) => {
								const device = devices.find((d) => d.id === h.device);
								return (
									<li
										key={h.time}
										className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
									>
										<div>
											<strong>{device?.name}</strong>
											<p className="text-muted">{device?.location}</p>
										</div>
										<time dateTime={new Date(h.time).toISOString()}>
											{date.format(h.time)}
										</time>
									</li>
								);
							})}
					</ul>
				</Panel>
			</div>
			{dialog && (
				<Dialog options={dialog} onClose={() => setDialog(undefined)} />
			)}
		</>
	);
}
