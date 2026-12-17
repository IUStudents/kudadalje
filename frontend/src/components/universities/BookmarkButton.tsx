import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { Icon } from "../ui/Icon";

const localeRoute = getRouteApi("/{-$locale}");

const style =
	"inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf border-[1.5px] border-sage bg-surface text-muted hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:bg-btn-primary-bg aria-pressed:text-btn-primary-text";
export default function BookmarkButton({
	id,
	name,
}: {
	id: string;
	name: string;
}) {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load bookmark translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	const { account, toggleBookmark } = useDemoSession();
	if (loaded?.locale !== locale) return null;
	const { profile: t } = loaded.t;
	const saved = account?.bookmarks.includes(id);
	const label = `${saved ? t.remove : t.add} · ${name}`;
	const icon = <Icon name="bookmark" className="size-5" />;
	return account ? (
		<button
			type="button"
			className={style}
			aria-label={label}
			title={label}
			aria-pressed={saved}
			onClick={() => toggleBookmark(id)}
		>
			{saved ? (
				<span aria-hidden="true" className="text-xl font-bold">
					✓
				</span>
			) : (
				icon
			)}
		</button>
	) : (
		<Link
			to="/{-$locale}/login"
			params={{ locale: locale === "en" ? "en" : undefined }}
			className={style}
			aria-label={`${common.header.login} · ${label}`}
			title={`${common.header.login} · ${label}`}
		>
			{icon}
		</Link>
	);
}
