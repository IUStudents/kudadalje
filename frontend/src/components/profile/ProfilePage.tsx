import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { profiles } from "../../data/profiles";
import { dashboardQuery } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import NotFound from "../NotFound";
import AccountPage from "./AccountPage";
import ProfileCard from "./ProfileCard";
import { useProfileTranslations } from "./useProfileTranslations";

export default function ProfilePage({ username }: { username?: string }) {
	const { locale, t } = useProfileTranslations();

	const { user, verified } = useAuth();
	const ownProfile = !username || (verified && user?.username === username);
	const profileQuery = useQuery({
		...dashboardQuery(user?.id ?? ""),
		enabled: ownProfile && verified && !!user,
	});
	if (!t) return null;

	if (username) {
		if (!verified) {
			return (
				<AccountPage title={t.public} publicView>
					<p role="status" className="text-lg text-muted">
						{t.dashboard.loading}
					</p>
				</AccountPage>
			);
		}
		const sampleProfile = profiles.find(
			(profile) => profile.username === username,
		);
		if (!sampleProfile && !ownProfile) return <NotFound />;
		return (
			<AccountPage title={t.public} publicView>
				{ownProfile && user ? (
					profileQuery.data ? (
						<ProfileCard profile={profileQuery.data.profile} locale={locale} />
					) : (
						<p
							role={profileQuery.isError ? "alert" : "status"}
							className="text-lg text-muted"
						>
							{profileQuery.isError
								? t.dashboard.errorText
								: t.dashboard.loading}
						</p>
					)
				) : sampleProfile ? (
					<ProfileCard profile={sampleProfile} locale={locale} />
				) : (
					<NotFound />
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
			{user && profileQuery.data && (
				<>
					<ProfileCard profile={profileQuery.data.profile} locale={locale} />
					<Link
						to="/{-$locale}/profile/$username"
						params={(prev) => ({ ...prev, username: user.username })}
						className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-muted hover:underline focus-visible:outline-2"
					>
						{t.viewPublic}
					</Link>
				</>
			)}
		</AccountPage>
	);
}
