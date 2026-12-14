import { Link } from "@tanstack/react-router";
import { canSeeProfile } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import NotFound from "../NotFound";
import AccountPage from "./AccountPage";
import EmptyState from "./EmptyState";
import ProfileActivity from "./ProfileActivity";
import ProfileCard from "./ProfileCard";

export default function ProfilePage({
	username,
	forum = "unsa",
}: {
	username?: string;
	forum?: string;
}) {
	const { viewer, accounts, ready } = useDemoSession();
	const { profile: t, home } = getTranslations(defaultLocale);
	if (username) {
		const owner = accounts.find((a) => a.profile.username === username);
		if (ready && (!owner || owner.inactive)) return <NotFound />;
		const members = owner?.visibility === "members";
		return (
			<AccountPage title={t.public} publicView>
				{owner && canSeeProfile(owner, viewer) ? (
					<ProfileCard profile={owner.profile} locale={defaultLocale} />
				) : members ? (
					<EmptyState
						title={t.members}
						description={t.membersText}
						action={home.header.login}
						href="/login"
					/>
				) : (
					<EmptyState
						title={t.private}
						description={t.privateText}
						action={t.back}
						href={`/universities/${forum}#forum`}
					/>
				)}
			</AccountPage>
		);
	}
	return (
		<AccountPage
			title={t.mine}
			actions={
				<Link
					to="/settings"
					className="inline-flex min-h-11 items-center rounded-leaf border-[1.5px] border-muted bg-surface px-4 text-sm font-bold text-muted hover:bg-alt focus-visible:outline-2 sm:text-base"
				>
					{t.edit}
				</Link>
			}
		>
			{viewer && (
				<>
					<ProfileCard profile={viewer} locale={defaultLocale} />
					<Link
						to="/profile/$username"
						params={{ username: viewer.username }}
						className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:underline focus-visible:outline-2"
					>
						{t.viewPublic}
					</Link>
					<ProfileActivity key={viewer.username} viewer={viewer} />
				</>
			)}
		</AccountPage>
	);
}
