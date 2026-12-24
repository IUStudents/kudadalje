import { useMutation } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import { profileUrl } from "../../data/profiles";
import {
	ApiNetworkError,
	patchProfileSettings,
	type SettingsProfile,
	type SettingsProfileLink,
	UnauthenticatedError,
} from "../../lib/api";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import Avatar from "../profile/Avatar";
import { ErrorSlot, fieldClassName } from "../ui/FormField";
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
		!["image/avif", "image/webp", "image/jpeg", "image/png"].includes(
			file.type,
		) ||
		file.size > 5 * 1024 * 1024
	)
		throw Error();
	const bitmap = await createImageBitmap(file);
	try {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 256;
		const side = Math.min(bitmap.width, bitmap.height);
		const context = canvas.getContext("2d");
		if (!context) throw Error();
		context.drawImage(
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

type Field = "first" | "last" | `link${number}`;
type Draft = {
	first: string;
	last: string;
	bio: string;
	job: string;
	workplace: string;
	title: string;
	prefix: string;
	language: Locale;
	zone: string;
	avatarUrl: string | null;
};

function avatarRole(role: SettingsProfile["role"]) {
	if (role === "student") return "university" as const;
	if (role === "alumni") return "alumni" as const;
	if (role === "eif") return "expert" as const;
	return "highSchool" as const;
}

export default function ProfileSettings({
	data,
	prefixOptions,
	onSaved,
	onAuthFailure,
}: {
	data: SettingsProfile;
	prefixOptions: ReadonlyArray<{ value: string; label: string }>;
	onSaved: (data: SettingsProfile) => void;
	onAuthFailure: () => void;
}) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile" | "settings">;
	} | null>(null);
	const [draft, setDraft] = useState<Draft>(() => createDraft(data));
	const [links, setLinks] = useState<SettingsProfileLink[]>(() => data.links);
	const [saved, setSaved] = useState(false);
	const [error, setError] = useState<string>();
	const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
	const [photoError, setPhotoError] = useState(false);
	const [busyPhoto, setBusyPhoto] = useState(false);
	const photoInput = useRef<HTMLInputElement>(null);
	const photoDialog = useRef<HTMLDialogElement>(null);
	const mutation = useMutation({ mutationFn: patchProfileSettings });

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "settings"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((cause: unknown) => {
				if (active)
					console.error("Failed to load profile settings translations", cause);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	useEffect(() => {
		setDraft(createDraft(data));
		setLinks(data.links);
		setSaved(false);
		setError(undefined);
	}, [data]);

	if (!loaded || loaded.locale !== locale) return null;
	const { profile, settings: t } = loaded.t;
	const eligible = data.role === "eif" || data.role === "alumni";
	const dirty =
		draft.first !== data.firstName ||
		draft.last !== data.lastName ||
		draft.bio !== (data.bio ?? "") ||
		draft.job !== (data.job ?? "") ||
		draft.workplace !== (data.workplace ?? "") ||
		draft.title !== (data.title ?? "") ||
		draft.prefix !== (data.prefix ?? "") ||
		draft.language !== data.locale ||
		draft.zone !== (data.timeZone ?? "UTC") ||
		draft.avatarUrl !== data.avatarUrl ||
		links.length !== data.links.length ||
		links.some((link, index) => {
			const original = data.links[index];
			return (
				!original ||
				link.position !== original.position ||
				link.serviceKey !== original.serviceKey ||
				link.href !== original.href
			);
		});

	function change(patch: Partial<Draft>) {
		setDraft((current) => ({ ...current, ...patch }));
		setSaved(false);
		setError(undefined);
	}
	async function choosePhoto(file: File) {
		setBusyPhoto(true);
		setPhotoError(false);
		try {
			change({ avatarUrl: await resizePhoto(file) });
		} catch {
			setPhotoError(true);
		} finally {
			setBusyPhoto(false);
		}
	}
	function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const issues: Partial<Record<Field, string>> = {};
		if (!draft.first.trim()) issues.first = t.required;
		if (!draft.last.trim()) issues.last = t.required;
		const normalized = links.map((link, index) => {
			const href = profileUrl(link.href);
			if (!href) issues[`link${index}`] = t.linkError;
			return { position: index, serviceKey: link.serviceKey, href: href ?? "" };
		});
		const seen = new Set<string>();
		for (const [index, link] of normalized.entries()) {
			if (seen.has(link.href)) issues[`link${index}`] = t.linkError;
			seen.add(link.href);
		}
		setErrors(issues);
		if (Object.keys(issues).length) return;
		setError(undefined);
		mutation.mutate(
			{
				firstName: draft.first.trim(),
				lastName: draft.last.trim(),
				avatarUrl: draft.avatarUrl,
				bio: draft.bio.trim() || null,
				job: draft.job.trim() || null,
				workplace: draft.workplace.trim() || null,
				prefix: draft.prefix || null,
				title: draft.title.trim() || null,
				locale: draft.language,
				timeZone: draft.zone || null,
				links: normalized,
			},
			{
				onSuccess: (next) => {
					onSaved(next);
					setDraft(createDraft(next));
					setLinks(next.links);
					setSaved(true);
				},
				onError: (cause) => {
					if (cause instanceof UnauthenticatedError) return onAuthFailure();
					setError(
						cause instanceof ApiNetworkError ? t.networkError : t.saveError,
					);
				},
			},
		);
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
						value={draft[key]}
						aria-invalid={!!errors[key]}
						className={
							errors[key] ? fieldClassName(true, true, "mt-1 h-12 px-3") : input
						}
						onChange={(event) => {
							change({ [key]: event.target.value });
							setErrors((current) => ({ ...current, [key]: undefined }));
						}}
					/>
				</label>
				<ErrorSlot id={`err-${key}`}>{errors[key]}</ErrorSlot>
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
								profile={{
									firstName: draft.first,
									lastName: draft.last,
									role: avatarRole(data.role),
									avatarUrl: draft.avatarUrl,
								}}
							/>
							<IconButton
								aria-label={t.changePhoto}
								aria-haspopup="dialog"
								className="absolute -right-1.5 -bottom-1.5"
								disabled={busyPhoto}
								onClick={() => photoDialog.current?.showModal()}
							>
								<span className="flex size-8 items-center justify-center rounded-full bg-btn-primary-bg text-btn-primary-text ring-2 ring-surface">
									<Icon name="pen" className="size-5" />
								</span>
							</IconButton>
						</div>
						<div className="min-w-0 flex-1 basis-40">
							<p className="wrap-anywhere font-bold">@{data.username}</p>
							<p className="text-sm text-muted">
								{profile.roles[avatarRole(data.role)]}
							</p>
							<input
								type="file"
								ref={photoInput}
								hidden
								accept="image/avif,image/jpeg,image/png,image/webp"
								onChange={(event) => {
									const file = event.target.files?.[0];
									if (file) void choosePhoto(file);
									event.target.value = "";
								}}
							/>
						</div>
					</div>
					<dialog
						ref={photoDialog}
						className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-40px)] max-w-xs overflow-y-auto rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text shadow-xl backdrop:bg-menu-backdrop"
					>
						<h2 className="mb-5 text-center font-display text-2xl font-semibold">
							{t.profilePhoto}
						</h2>
						<div className="grid gap-3">
							<button
								type="button"
								className={`${outline} justify-center`}
								onClick={() => {
									photoDialog.current?.close();
									photoInput.current?.click();
								}}
							>
								{t.changePhoto}
							</button>
							<button
								type="button"
								disabled={!draft.avatarUrl}
								className={`${outline} justify-center disabled:opacity-50`}
								onClick={() => {
									photoDialog.current?.close();
									change({ avatarUrl: null });
								}}
							>
								{t.removePhoto}
							</button>
							<button
								type="button"
								className="min-h-11 cursor-pointer font-bold text-muted"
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
							onChange={(event) => change({ prefix: event.target.value })}
						>
							<option value="">{t.none}</option>
							{prefixOptions.map(({ value, label }) => (
								<option key={value} value={value}>
									{label}
								</option>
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
							maxLength={500}
							value={draft.bio}
							onChange={(event) => change({ bio: event.target.value })}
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
									onChange={(event) => change({ title: event.target.value })}
								>
									<option value="">{t.none}</option>
									<option value="prof">prof</option>
									<option value="assoc_prof">assoc prof</option>
									<option value="asst_prof">asst prof</option>
								</SettingsSelect>
							)}
							<label className={`${caption} min-w-0 grow-3 basis-44`}>
								{t.job}
								<input
									maxLength={100}
									className={input}
									value={draft.job}
									onChange={(event) => change({ job: event.target.value })}
								/>
							</label>
						</div>
						<label className={caption}>
							{t.workplace}
							<input
								maxLength={150}
								className={input}
								value={draft.workplace}
								onChange={(event) => change({ workplace: event.target.value })}
							/>
						</label>
					</Panel>
					<Panel title={t.links}>
						<p className="text-sm text-muted">{t.three}</p>
						{links.map((link, index) => {
							const key: Field = `link${index}`;
							return (
								<fieldset key={link.position} className="min-w-0">
									<div className="grid grid-cols-[1fr_auto] items-end gap-x-2 gap-y-1 sm:grid-cols-[minmax(max-content,1fr)_minmax(0,2fr)_auto]">
										<SettingsSelect
											label={`${t.service} ${index + 1}`}
											value={link.serviceKey}
											onChange={(event) =>
												setLinks((current) =>
													current.map((item, itemIndex) =>
														itemIndex === index
															? { ...item, serviceKey: event.target.value }
															: item,
													),
												)
											}
										>
											{data.linkServices.map((service) => (
												<option key={service.key} value={service.key}>
													{service.name}
												</option>
											))}
										</SettingsSelect>
										<label
											className={`${caption} col-span-2 min-w-0 sm:col-span-1`}
										>
											{t.url} {index + 1}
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
												onChange={(event) => {
													setSaved(false);
													setLinks((current) =>
														current.map((item, itemIndex) =>
															itemIndex === index
																? { ...item, href: event.target.value }
																: item,
														),
													);
												}}
											/>
										</label>
										<button
											type="button"
											className="col-start-2 row-start-1 grid size-12 cursor-pointer place-items-center rounded-leaf text-muted hover:bg-alt sm:col-start-3"
											aria-label={`${t.remove} ${index + 1}`}
											onClick={() =>
												setLinks((current) =>
													current.filter((_, itemIndex) => itemIndex !== index),
												)
											}
										>
											<Icon name="close" className="size-5" />
										</button>
									</div>
									<ErrorSlot id={`err-${key}`}>{errors[key]}</ErrorSlot>
								</fieldset>
							);
						})}
						{links.length < 3 && (
							<button
								className={`${outline} sm:self-start`}
								type="button"
								onClick={() =>
									setLinks((current) => [
										...current,
										{
											position: current.length,
											serviceKey: "website",
											href: "",
										},
									])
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
							onChange={(event) =>
								change({ language: event.target.value as Locale })
							}
						>
							<option value="en">{t.english}</option>
							<option value="bs">{t.bosnian}</option>
						</SettingsSelect>
						<SettingsSelect
							label={t.zone}
							value={draft.zone}
							onChange={(event) => change({ zone: event.target.value })}
						>
							<option value="UTC">UTC</option>
							<option value="Europe/Sarajevo">Europe/Sarajevo</option>
							{Intl.supportedValuesOf("timeZone")
								.filter((zone) => zone !== "Europe/Sarajevo")
								.map((zone) => (
									<option key={zone}>{zone}</option>
								))}
						</SettingsSelect>
					</div>
					<p className="text-sm text-muted">{t.languageHint}</p>
				</Panel>
				<Panel title={t.preview} className="max-lg:hidden">
					<p className="text-muted">{t.previewText}</p>
					<Link
						className={outline}
						to="/{-$locale}/profile/$username"
						params={{
							locale: locale === "en" ? "en" : undefined,
							username: data.username,
						}}
					>
						<Icon name="user-v1" className="size-5" />
						{profile.viewPublic}
					</Link>
				</Panel>
			</div>
			<Save
				saved={saved}
				disabled={busyPhoto || mutation.isPending || !dirty}
				error={error}
			/>
		</form>
	);
}

function createDraft(data: SettingsProfile): Draft {
	return {
		first: data.firstName,
		last: data.lastName,
		bio: data.bio ?? "",
		job: data.job ?? "",
		workplace: data.workplace ?? "",
		title: data.title ?? "",
		prefix: data.prefix ?? "",
		language: data.locale,
		zone: data.timeZone ?? "UTC",
		avatarUrl: data.avatarUrl,
	};
}
