import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getAuthHrefs, localizeHref } from "../../data/navigation";
import { canSeeProfile } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import NotFound from "../NotFound";
import AccountPage from "./AccountPage";
import EmptyState from "./EmptyState";
import ProfileActivity from "./ProfileActivity";
import ProfileCard from "./ProfileCard";

const localeRoute = getRouteApi("/{-$locale}");

export default function ProfilePage({
	username,
	forum = "unsa",
}: {
	username?: string;
	forum?: string;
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
				if (active) console.error("Failed to load profile translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	const { viewer, accounts, ready } = useDemoSession();
	if (loaded?.locale !== locale) return null;

	const { profile: t } = loaded.t;
	const authHrefs = getAuthHrefs(locale);
	if (username) {
		const owner = accounts.find((a) => a.profile.username === username);
		if (ready && (!owner || owner.inactive)) return <NotFound />;
		const members = owner?.visibility === "members";
		return (
			<AccountPage title={t.public} publicView>
				{owner && canSeeProfile(owner, viewer) ? (
					<ProfileCard profile={owner.profile} locale={locale} />
				) : members ? (
					<EmptyState
						title={t.members}
						description={t.membersText}
						action={common.header.login}
						href={authHrefs.login}
					/>
				) : (
					<EmptyState
						title={t.private}
						description={t.privateText}
						action={t.back}
						href={localizeHref(`/universities/${forum}#forum`, locale)}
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
					to="/{-$locale}/settings"
					params={(prev) => ({ ...prev })}
					className="inline-flex min-h-11 items-center rounded-leaf border-[1.5px] border-muted bg-surface px-4 text-sm font-bold text-muted hover:bg-alt focus-visible:outline-2 sm:text-base"
				>
					{t.edit}
				</Link>
			}
		>
			{viewer && (
				<>
					<ProfileCard profile={viewer} locale={locale} />
					<Link
						to="/{-$locale}/profile/$username"
						params={(prev) => ({ ...prev, username: viewer.username })}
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
