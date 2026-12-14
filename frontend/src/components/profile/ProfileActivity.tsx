import type { PublicProfile } from "../../data/profiles";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import AccountSections from "../ui/AccountSections";
import ProfileBookmarks from "./ProfileBookmarks";
import ProfileDiscussions from "./ProfileDiscussions";
import ProfileQuizResults from "./ProfileQuizResults";

const sections = ["posts", "replies", "bookmarks", "results"] as const;

export default function ProfileActivity({ viewer }: { viewer: PublicProfile }) {
	const t = getTranslations(defaultLocale).profile;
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
