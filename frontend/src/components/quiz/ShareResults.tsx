import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";

const localeRoute = getRouteApi("/{-$locale}");

export default function ShareResults({
	text,
	className,
	label,
}: {
	text: string;
	className: string;
	label: string;
}) {
	const { locale } = localeRoute.useRouteContext();
	const [translations, setTranslations] = useState<{
		locale: Locale;
		t: Translations<"profile">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile"])
			.then((t) => {
				if (active) setTranslations({ locale, t });
			})
			.catch((error: unknown) => {
				if (active) console.error("Failed to load share translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);
	const [status, setStatus] = useState<"copied" | "manual">();

	if (translations?.locale !== locale) return null;
	const t = translations.t.profile;
	async function share() {
		setStatus(undefined);
		if (navigator.share) {
			try {
				await navigator.share({ title: t.results, text });
				return;
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
			}
		}
		try {
			await navigator.clipboard.writeText(text);
			setStatus("copied");
		} catch {
			setStatus("manual");
		}
	}
	return (
		<>
			<button type="button" onClick={share} className={className}>
				{label}
			</button>
			{status && (
				<div className="order-last mt-3 basis-full text-muted" role="status">
					{status === "copied" ? (
						t.copied
					) : (
						<label>
							{t.copyManually}
							<textarea
								readOnly
								rows={5}
								value={text}
								onFocus={(e) => e.target.select()}
								className="mt-2 w-full rounded-leaf border border-sage bg-bg p-3"
							/>
						</label>
					)}
				</div>
			)}
		</>
	);
}
