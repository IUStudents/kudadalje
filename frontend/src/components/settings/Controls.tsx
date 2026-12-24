import { getRouteApi } from "@tanstack/react-router";
import {
	type ComponentPropsWithoutRef,
	type ReactNode,
	useEffect,
	useState,
} from "react";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import {
	ConfirmationDialog,
	type DialogOptions,
} from "../ui/ConfirmationDialog";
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
export { type DialogOptions, danger, outline } from "../ui/ConfirmationDialog";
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
	error,
}: {
	saved: boolean;
	disabled?: boolean;
	error?: string;
}) {
	const translations = useSaveTranslations();
	if (!translations) return null;
	const { settings: t } = translations;
	return (
		<div className="mt-6 flex flex-col gap-3 lg:mt-8 lg:flex-row lg:items-center lg:justify-between">
			<p role={error ? "alert" : "status"} className="text-sm text-muted">
				{error ?? (saved ? t.saved : "")}
			</p>
			<button
				type="submit"
				disabled={disabled}
				className={`${submitButton} disabled:cursor-not-allowed disabled:bg-muted disabled:text-surface disabled:opacity-100 disabled:hover:brightness-100 lg:w-auto lg:min-w-48`}
			>
				{t.save}
			</button>
		</div>
	);
}
export function Dialog({
	options,
	onClose,
}: {
	options: DialogOptions;
	onClose: () => void;
}) {
	const t = useSettingsTranslations();
	return (
		t && (
			<ConfirmationDialog
				options={options}
				onClose={onClose}
				dismiss={options.confirm ? t.cancel : t.close}
			/>
		)
	);
}
