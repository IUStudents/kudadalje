import { useQuery } from "@tanstack/react-query";
import { getRouteApi, Link, useLocation } from "@tanstack/react-router";
import { ApiError, requestJson, type UserProfile } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { buildLoginRedirect } from "../../lib/authRedirect";
import NotFound from "../NotFound";
import { outline } from "../ui/ConfirmationDialog";
import { AccountLayout } from "./AccountPage";
import ProfileCard from "./ProfileCard";

const route = getRouteApi("/{-$locale}/profile/$username");
export type MemberProfile = Pick<
	UserProfile,
	"firstName" | "lastName" | "username" | "bio" | "avatarUrl" | "role"
>;
type Result =
	{ membersOnly: true } | { membersOnly: false; profile: MemberProfile };

export default function ProfilePage({ username }: { username: string }) {
	const { locale } = route.useRouteContext();
	const {
		t: { profile: t },
	} = route.useLoaderData();
	const { verified, user, status } = useAuth();
	const { from, faculty, question, reply } = route.useSearch();
	const redirect = useLocation({
		select: (location) => buildLoginRedirect(location),
	});
	const query = useQuery({
		queryKey: ["member-profile", user?.id ?? null, username],
		enabled: verified && status !== "error",
		queryFn: ({ signal }) =>
			requestJson<Result>(
				`/api/users/profile/${encodeURIComponent(username)}`,
				{ signal },
			),
		retry: false,
		gcTime: 0,
	});
	const params = { locale: locale === "en" ? ("en" as const) : undefined };
	if (
		query.error instanceof ApiError &&
		[400, 404].includes(query.error.status)
	)
		return <NotFound />;
	return (
		<AccountLayout
			title={t.public}
			actions={
				from ? (
					<Link
						to="/{-$locale}/universities/$uni"
						params={{ ...params, uni: from }}
						search={{ faculty, question }}
						hash={reply ? `reply-${reply}` : (question ?? "forum")}
						className={outline}
					>
						{t.back}
					</Link>
				) : undefined
			}
		>
			{status === "error" || query.isError ? (
				<p role="alert">{t.dashboard.errorText}</p>
			) : !verified || !query.data ? (
				<p role="status">{t.dashboard.loading}</p>
			) : query.data.membersOnly ? (
				<div className="rounded-campus border border-sage bg-surface p-6">
					<h2 className="font-display text-2xl font-semibold">{t.members}</h2>
					<Link
						className="inline-flex min-h-11 items-center font-bold underline"
						to="/{-$locale}/login"
						params={params}
						search={redirect ? { redirect } : {}}
					>
						{t.membersText}
					</Link>
				</div>
			) : (
				<ProfileCard profile={query.data.profile} locale={locale} />
			)}
		</AccountLayout>
	);
}
