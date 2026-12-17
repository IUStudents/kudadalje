import { getRouteApi, Link } from "@tanstack/react-router";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import {
	type ProfileLink,
	type PublicProfile,
	profileUrl,
} from "../../data/profiles";
import {
	availableZones,
	type DemoAccount,
	prefixes,
	services,
} from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import Avatar, { RoleBadge } from "../profile/Avatar";
import { card, ErrorSlot, fieldClassName, submitButton } from "../ui/FormField";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";
import {
	caption,
	grid,
	input,
	outline,
	Panel,
	Save,
	SettingsSelect,
} from "./Controls";

const localeRoute = getRouteApi("/{-$locale}");

async function resizePhoto(file: File) {
	if (
		!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
		file.size > 5 * 1024 * 1024
	)
		throw Error();
	const bitmap = await createImageBitmap(file);
	try {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 256;
		const side = Math.min(bitmap.width, bitmap.height);
		const ctx = canvas.getContext("2d");
		if (!ctx) throw Error();
		ctx.drawImage(
			bitmap,
			(bitmap.width - side) / 2,
			(bitmap.height - side) / 2,
			side,
			side,
			0,
			0,
			256,
			256,
		);
		return canvas.toDataURL("image/jpeg", 0.84);
	} finally {
		bitmap.close();
	}
}

const titles = ["Dr.", "Prof.", "Prof. Dr.", "Mr. sc.", "PhD"];
type Field = "first" | "last" | `link${number}`;
export default function ProfileSettings({ account }: { account: DemoAccount }) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile" | "settings">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "settings"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load profile settings translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	const { update } = useDemoSession();
	const p = account.profile;
	const [draft, setDraft] = useState(() => ({
		first: p.firstName,
		last: p.lastName,
		bio: p.bio?.[locale] ?? "",
		job: p.job?.[locale] ?? "",
		workplace: p.workplace ?? "",
		title: p.title ?? "",
		prefix: p.prefix ?? "",
		language: account.language,
		zone: account.timeZone,
		photo: p.photo,
	}));
	const [zones] = useState(() => [...availableZones()]);
	const [links, setLinks] = useState<ProfileLink[]>(() => [...(p.links ?? [])]);
	const [saved, setSaved] = useState(false);
	const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
	const photoInput = useRef<HTMLInputElement>(null);
	const photoDialog = useRef<HTMLDialogElement>(null);
	const [busy, setBusy] = useState(false);
	const [photoError, setPhotoError] = useState(false);
	const eligible = p.role === "expert" || p.role === "alumni";

	if (loaded?.locale !== locale) return null;
	const { profile, settings: t } = loaded.t;

	function change(patch: Partial<typeof draft>) {
		setDraft((d) => ({ ...d, ...patch }));
		setSaved(false);
	}
	function editLinks(next: ProfileLink[]) {
		setLinks(next);
		setSaved(false);
		setErrors(({ first, last }) => ({ first, last }));
	}
	async function choosePhoto(file: File) {
		setBusy(true);
		setPhotoError(false);
		setSaved(false);
		try {
			change({ photo: await resizePhoto(file) });
		} catch {
			setPhotoError(true);
		} finally {
			setBusy(false);
		}
	}
	function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy) return;
		const issues: Partial<Record<Field, string>> = {};
		if (!draft.first.trim()) issues.first = t.required;
		if (!draft.last.trim()) issues.last = t.required;
		const seen = new Set<string>();
		const normalized = links.map((link, i) => {
			const href = profileUrl(link.href);
			if (!href || seen.has(href)) issues[`link${i}`] = t.linkError;
			if (href) seen.add(href);
			return { ...link, href: href ?? "" };
		});
		setErrors(issues);
		const invalid = Object.keys(issues)[0];
		if (invalid) {
			event.currentTarget
				.querySelector<HTMLInputElement>(`[name="${invalid}"]`)
				?.focus();
			return;
		}
		function localized(key: "bio" | "job") {
			const value = draft[key].trim();
			return value === p[key]?.[locale]
				? p[key]
				: value
					? { en: value, bs: value }
					: undefined;
		}
		const details = {
			...p,
			firstName: draft.first.trim(),
			lastName: draft.last.trim(),
			photo: draft.photo,
			prefix: prefixes.find((v) => v === draft.prefix),
			bio: localized("bio"),
			job: localized("job"),
			workplace: draft.workplace.trim() || undefined,
			links: normalized,
		};
		const next: PublicProfile =
			details.role === "expert" || details.role === "alumni"
				? { ...details, title: draft.title || undefined }
				: details;
		update((a) => ({
			...a,
			profile: next,
			language: draft.language,
			timeZone: draft.zone,
		}));
		setLinks(normalized);
		setSaved(true);
	}
	function name(key: "first" | "last") {
		return (
			<div className="min-w-0">
				<label className={caption}>
					{t[key]}
					<input
						name={key}
						required
						maxLength={80}
						autoComplete={key === "first" ? "given-name" : "family-name"}
						value={draft[key]}
						aria-invalid={!!errors[key]}
						aria-describedby={`err-${key}`}
						className={
							errors[key] ? fieldClassName(true, true, "mt-1 h-12 px-3") : input
						}
						onChange={(e) => {
							change({ [key]: e.target.value });
							setErrors({ ...errors, [key]: undefined });
						}}
					/>
				</label>
				{errors[key] && <ErrorSlot id={`err-${key}`}>{errors[key]}</ErrorSlot>}
			</div>
		);
	}
	return (
		<form noValidate onSubmit={save}>
			<div className={grid}>
				<Panel title={t.personal}>
					<div className="flex flex-wrap items-center gap-4">
						<div className="relative shrink-0">
							<Avatar
								large
								showBadge={false}
								profile={{ ...p, photo: draft.photo }}
							/>
							<IconButton
								aria-label={t.changePhoto}
								aria-haspopup="dialog"
								className="absolute -right-1.5 -bottom-1.5"
								disabled={busy}
								onClick={() => photoDialog.current?.showModal()}
							>
								<span className="flex size-8 items-center justify-center rounded-full bg-btn-primary-bg text-btn-primary-text ring-2 ring-surface">
									<Icon name="pen" className="size-5" />
								</span>
							</IconButton>
						</div>
						<div className="min-w-0 flex-1 basis-40">
							<p className="flex items-center gap-2 font-bold">
								<span className="wrap-anywhere">@{p.username}</span>
								<RoleBadge role={p.role} />
							</p>
							<p className="text-sm text-muted">{profile.roles[p.role]}</p>
							<input
								type="file"
								ref={photoInput}
								hidden
								accept="image/jpeg,image/png,image/webp"
								onChange={(e) => {
									const file = e.target.files?.[0];
									if (file) void choosePhoto(file);
									e.target.value = "";
								}}
							/>
						</div>
					</div>
					<dialog
						ref={photoDialog}
						aria-labelledby="photo-dialog-title"
						className={`${card} fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-40px)] max-w-xs overflow-y-auto text-text shadow-xl backdrop:bg-menu-backdrop backdrop:backdrop-blur-sm`}
					>
						<h2
							id="photo-dialog-title"
							className="mb-5 text-center font-display text-2xl font-semibold"
						>
							{t.profilePhoto}
						</h2>
						<div className="grid gap-3">
							<button
								type="button"
								className={submitButton}
								onClick={() => {
									photoDialog.current?.close();
									photoInput.current?.click();
								}}
							>
								{t.changePhoto}
							</button>
							<button
								type="button"
								className={`${outline} disabled:cursor-default disabled:opacity-50`}
								disabled={!draft.photo}
								onClick={() => {
									photoDialog.current?.close();
									change({ photo: undefined });
									setPhotoError(false);
								}}
							>
								{t.removePhoto}
							</button>
							<button
								type="button"
								className="min-h-11 cursor-pointer font-bold text-muted hover:underline focus-visible:outline-2"
								onClick={() => photoDialog.current?.close()}
							>
								{t.cancel}
							</button>
						</div>
					</dialog>
					{photoError && <ErrorSlot id="photo-error">{t.photoError}</ErrorSlot>}
					<div className="grid grid-cols-[minmax(5rem,auto)_minmax(0,1fr)] gap-3 sm:grid-cols-[minmax(max-content,1fr)_2fr_2fr]">
						<SettingsSelect
							label={t.prefix}
							value={draft.prefix}
							onChange={(e) => change({ prefix: e.target.value })}
						>
							<option value="">{t.none}</option>
							{prefixes.map((v) => (
								<option key={v}>{v}</option>
							))}
						</SettingsSelect>
						{name("first")}
						<div className="col-span-2 sm:col-span-1">{name("last")}</div>
					</div>
					<label className={caption}>
						{t.bio}
						<textarea
							rows={4}
							className={`${input} h-auto min-h-28 py-3`}
							maxLength={700}
							value={draft.bio}
							onChange={(e) => change({ bio: e.target.value })}
						/>
					</label>
					<p className="mt-auto border-t border-sage pt-5 text-sm text-muted">
						{t.fixed}
					</p>
				</Panel>
				<div className="grid min-w-0 gap-5">
					<Panel title={t.professional}>
						<div className="flex flex-wrap gap-3">
							{eligible && (
								<SettingsSelect
									label={t.title}
									labelClassName="grow basis-34"
									value={draft.title}
									onChange={(e) => change({ title: e.target.value })}
								>
									<option value="">{t.none}</option>
									{titles.map((v) => (
										<option key={v}>{v}</option>
									))}
								</SettingsSelect>
							)}
							<label className={`${caption} min-w-0 grow-[3] basis-44`}>
								{t.job}
								<input
									maxLength={120}
									className={input}
									value={draft.job}
									onChange={(e) => change({ job: e.target.value })}
								/>
							</label>
						</div>
						<label className={caption}>
							{t.workplace}
							<input
								maxLength={160}
								className={input}
								value={draft.workplace}
								onChange={(e) => change({ workplace: e.target.value })}
							/>
						</label>
					</Panel>
					<Panel title={t.links}>
						<p className="text-sm text-muted">{t.three}</p>
						{links.map((link, i) => {
							const key: Field = `link${i}`;
							function edit(patch: Partial<ProfileLink>) {
								editLinks(
									links.map((item, index) =>
										index === i ? { ...item, ...patch } : item,
									),
								);
							}
							return (
								<fieldset key={key} className="min-w-0">
									<div className="grid grid-cols-[1fr_auto] items-end gap-x-2 gap-y-1 sm:grid-cols-[minmax(max-content,1fr)_minmax(0,2fr)_auto]">
										<SettingsSelect
											label={`${t.service} ${i + 1}`}
											labelClassName="min-w-0"
											value={link.service}
											onChange={(e) =>
												edit({
													service: e.target.value as ProfileLink["service"],
												})
											}
										>
											{services.map((v) => (
												<option value={v} key={v}>
													{profile.services[v]}
												</option>
											))}
										</SettingsSelect>
										<label
											className={`${caption} col-span-2 min-w-0 sm:col-span-1`}
										>
											{t.url} {i + 1}
											<input
												name={key}
												type="url"
												required
												maxLength={512}
												className={
													errors[key]
														? fieldClassName(true, true, "mt-1 h-12 px-3")
														: input
												}
												value={link.href}
												onChange={(e) => edit({ href: e.target.value })}
												aria-invalid={!!errors[key]}
												aria-describedby={
													errors[key] ? `err-${key}` : undefined
												}
											/>
										</label>
										<button
											type="button"
											className="col-start-2 row-start-1 grid size-12 cursor-pointer place-items-center rounded-leaf text-muted hover:bg-alt sm:col-start-3"
											aria-label={`${t.remove} ${profile.services[link.service]} ${i + 1}`}
											onClick={() =>
												editLinks(links.filter((_, index) => index !== i))
											}
										>
											<Icon name="close" className="size-5" />
										</button>
									</div>
									{errors[key] && (
										<ErrorSlot id={`err-${key}`}>{errors[key]}</ErrorSlot>
									)}
								</fieldset>
							);
						})}
						{links.length < 3 && (
							<button
								className={`${outline} sm:self-start`}
								type="button"
								onClick={() =>
									editLinks([...links, { service: "website", href: "" }])
								}
							>
								<span aria-hidden="true">+</span>
								{t.add}
							</button>
						)}
					</Panel>
				</div>
				<Panel title={t.languageTime}>
					<div className="grid gap-3 sm:grid-cols-[max-content_minmax(0,1fr)]">
						<SettingsSelect
							label={t.language}
							value={draft.language}
							onChange={(e) => change({ language: e.target.value as Locale })}
						>
							<option value="en">{t.english}</option>
							<option value="bs">{t.bosnian}</option>
						</SettingsSelect>
						<SettingsSelect
							label={t.zone}
							labelClassName="[&_select]:tracking-tight"
							value={draft.zone}
							onChange={(e) => change({ zone: e.target.value })}
						>
							{zones.map((v) => (
								<option key={v}>{v}</option>
							))}
						</SettingsSelect>
					</div>
					<p className="text-sm text-muted">{t.languageHint}</p>
				</Panel>
				<Panel title={t.preview} className="max-lg:hidden">
					<p className="text-muted">{t.previewText}</p>
					<Link
						className={`${outline} self-start`}
						to="/{-$locale}/profile/$username"
						params={{
							locale: locale === "en" ? "en" : undefined,
							username: p.username,
						}}
					>
						<Icon name="user-v1" className="size-5" />
						{profile.viewPublic}
					</Link>
				</Panel>
			</div>
			<Save saved={saved} disabled={busy} />
		</form>
	);
}
