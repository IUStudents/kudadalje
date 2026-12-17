import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import AccountSections from "../ui/AccountSections";
import ProfileBookmarks from "./ProfileBookmarks";
import ProfileDiscussions from "./ProfileDiscussions";
import ProfileQuizResults from "./ProfileQuizResults";

const localeRoute = getRouteApi("/{-$locale}");
const sections = ["posts", "replies", "bookmarks", "results"] as const;

export default function ProfileActivity({ viewer }: { viewer: PublicProfile }) {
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
				if (active) console.error("Failed to load profile translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	if (loaded?.locale !== locale) return null;
	const t = loaded.t.profile;
	const tabs = sections.filter(
		(tab) => tab !== "results" || viewer.role === "highSchool",
	);
	return (
		<AccountSections tabs={tabs} initial="posts" label={t.activity} labels={t}>
			{(tab) =>
				tab === "posts" || tab === "replies" ? (
					<ProfileDiscussions mode={tab} />
				) : tab === "bookmarks" ? (
					<ProfileBookmarks />
				) : (
					<ProfileQuizResults />
				)
			}
		</AccountSections>
	);
}
