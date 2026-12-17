import { getRouteApi } from "@tanstack/react-router";
import {
	type ComponentPropsWithoutRef,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { card, focus, submitButton } from "../ui/FormField";

const localeRoute = getRouteApi("/{-$locale}");

export function useSettingsTranslations() {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"settings">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["settings"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load settings control translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	return loaded?.locale === locale ? loaded.t.settings : null;
}

function useSaveTranslations() {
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
				if (active) console.error("Failed to load save translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	return loaded?.locale === locale ? loaded.t : null;
}

export const grid = "grid gap-5 lg:grid-cols-2 lg:gap-6";
export const outline = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-leaf border-[1.5px] border-muted px-4 py-2 text-sm font-bold text-muted hover:bg-alt ${focus}`;
export const danger = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf bg-danger px-5 py-2 font-bold text-surface hover:brightness-95 ${focus}`;
export const input = `mt-1 block h-12 w-full min-w-0 rounded-leaf border-[1.5px] border-sage bg-bg px-3 font-normal text-text ${focus}`;
export const caption = "text-sm font-medium text-muted";

export function SettingsSelect({
	label,
	labelClassName = "",
	...props
}: Pick<
	ComponentPropsWithoutRef<"select">,
	"value" | "onChange" | "children"
> & { label: string; labelClassName?: string }) {
	return (
		<label className={`${caption} ${labelClassName}`}>
			{label}
			<span className="relative block">
				<select
					{...props}
					className={`${input} appearance-none truncate pr-10`}
				/>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute right-4 top-1/2 size-2.5 -translate-y-[70%] rotate-45 border-r-2 border-b-2 border-text"
				/>
			</span>
		</label>
	);
}

export function Panel({
	title,
	children,
	className = "",
}: {
	title: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<section className={`${card} flex flex-col gap-4 text-text ${className}`}>
			<h2 className="font-display text-[26px] font-semibold leading-tight lg:text-[30px]">
				{title}
			</h2>
			{children}
		</section>
	);
}
export function Save({
	saved,
	disabled,
}: {
	saved: boolean;
	disabled?: boolean;
}) {
	const translations = useSaveTranslations();
	const { memoryOnly } = useDemoSession();
	if (!translations) return null;
	const { profile, settings: t } = translations;
	return (
		<div className="mt-6 flex flex-col gap-3 lg:mt-8 lg:flex-row lg:items-center lg:justify-between">
			<p role="status" className="text-sm text-muted">
				{saved ? (memoryOnly ? profile.memory : t.saved) : profile.demoInfo}
			</p>
			<button
				type="submit"
				disabled={disabled}
				className={`${submitButton} disabled:opacity-50 lg:w-auto lg:min-w-48`}
			>
				{t.save}
			</button>
		</div>
	);
}
export type DialogOptions = {
	title: string;
	body: string;
	confirm?: string;
	destructive?: boolean;
	onConfirm?: () => void;
};
export function Dialog({
	options,
	onClose,
}: {
	options: DialogOptions;
	onClose: () => void;
}) {
	const translations = useSettingsTranslations();
	const translationsReady = translations !== null;
	const ref = useRef<HTMLDialogElement>(null);
	const id = useId();
	useEffect(() => {
		if (!translationsReady) return;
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
	}, [translationsReady]);
	if (!translations) return null;
	const t = translations;
	return (
		<dialog
			ref={ref}
			aria-labelledby={id}
			aria-describedby={`${id}-body`}
			onCancel={(e) => {
				e.preventDefault();
				onClose();
			}}
			className={
				card +
				" fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-40px)] max-w-md overflow-y-auto text-text shadow-xl backdrop:bg-menu-backdrop backdrop:backdrop-blur-sm"
			}
		>
			<h2 id={id} className="font-display text-3xl font-semibold">
				{options.title}
			</h2>
			<p id={`${id}-body`} className="my-5 text-muted">
				{options.body}
			</p>
			<div className="flex flex-wrap justify-end gap-3">
				<button type="button" className={outline} onClick={onClose}>
					{options.confirm ? t.cancel : t.close}
				</button>
				{options.confirm && (
					<button
						type="button"
						className={
							options.destructive ? danger : `${submitButton} sm:w-auto`
						}
						onClick={() => {
							onClose();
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
