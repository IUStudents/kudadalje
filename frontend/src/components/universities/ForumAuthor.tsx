import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { ForumReply } from "../../data/universities";
import { canSeeProfile } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";

const localeRoute = getRouteApi("/{-$locale}");

export default function ForumAuthor({
	item,
	uni,
}: {
	uni: string;
	item: Pick<ForumReply, "username" | "author" | "role">;
}) {
	const { locale } = localeRoute.useRouteContext();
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
					console.error("Failed to load forum author translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);
	const { accounts, viewer } = useDemoSession();
	if (loaded?.locale !== locale) return null;
	const t = loaded.t.profile;
	const account = accounts.find((a) => a.profile.username === item.username);
	if (!account || account.inactive)
		return (
			<span>
				{item.author} · {t.roles[item.role]}
			</span>
		);
	const p = account.profile;
	const author = canSeeProfile(account, viewer)
		? `${p.firstName} ${p.lastName.charAt(0)}.`
		: item.author;
	return (
		<Link
			to="/{-$locale}/profile/$username"
			params={{
				locale: locale === "en" ? "en" : undefined,
				username: p.username,
			}}
			search={{ from: uni }}
			className="inline-flex min-h-11 items-center rounded-sm font-bold text-muted hover:underline focus-visible:outline-2"
		>
			{author} · {t.roles[p.role]}
		</Link>
	);
}
