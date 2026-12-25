import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { Icon } from "../ui/Icon";
import Avatar from "./Avatar";
import type { MemberProfile } from "./ProfilePage";

const localeRoute = getRouteApi("/{-$locale}");

export default function ProfileCard({
	profile,
	locale,
}: {
	profile: PublicProfile | MemberProfile;
	locale: Locale;
}) {
	const { locale: routeLocale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(routeLocale, ["profile"])
			.then((t) => {
				if (active) setLoaded({ locale: routeLocale, t });
			})
			.catch((error: unknown) => {
				if (active) console.error("Failed to load profile translations", error);
			});
		return () => {
			active = false;
		};
	}, [routeLocale]);

	if (loaded?.locale !== routeLocale) return null;
	const t = loaded.t.profile;
	const isApiProfile = "avatarUrl" in profile;
	const { firstName, lastName, username } = profile;
	const roleLabel = isApiProfile
		? t.dashboard.roles[profile.role]
		: t.roles[profile.role];
	const prefix = isApiProfile ? undefined : profile.prefix;
	const title = isApiProfile ? undefined : profile.title;
	const name = [prefix, title, firstName, lastName].filter(Boolean).join(" ");
	const position = isApiProfile
		? ""
		: [profile.job?.[locale], profile.workplace].filter(Boolean).join(" · ");
	const bio = isApiProfile ? profile.bio : profile.bio?.[locale];
	const links = isApiProfile ? undefined : profile.links;

	return (
		<article className="flex flex-col items-center gap-5 rounded-campus border-[1.5px] border-sage bg-surface px-5 py-7 text-center text-text wrap-anywhere lg:flex-row lg:gap-8 lg:p-8 lg:text-left">
			<div className="flex max-w-full flex-col items-center gap-2 lg:w-36 lg:shrink-0">
				<Avatar profile={profile} large showBadge={!isApiProfile} />
				<p className="text-center text-sm font-medium text-muted">
					@{username}
				</p>
			</div>
			<div className="min-w-0 lg:flex-1 lg:self-stretch lg:border-l lg:border-sage lg:pl-8 lg:py-1">
				<div className="flex flex-col items-center gap-2 lg:flex-row lg:flex-wrap lg:gap-x-4">
					<h2 className="font-display text-[30px] leading-tight font-semibold lg:text-[36px]">
						{name}
					</h2>
					<span className="rounded-[4px_12px] bg-alt px-3 py-1 text-sm font-bold">
						{roleLabel}
					</span>
				</div>
				{position && <p className="mt-3 font-semibold">{position}</p>}
				{bio && (
					<p className="mt-2 max-w-[58ch] leading-relaxed text-muted">{bio}</p>
				)}
			</div>
			{links && links.length > 0 && (
				<div className="flex flex-col justify-center gap-3 lg:max-w-60 lg:self-stretch lg:border-l lg:border-sage lg:pl-8">
					<h3 className="sr-only text-sm font-bold lg:not-sr-only">
						{t.online}
					</h3>
					<ul className="flex flex-wrap justify-center gap-2 lg:justify-start">
						{links.slice(0, 3).map(({ service, href }) => (
							<li key={href}>
								<a
									href={href}
									aria-label={t.services[service]}
									title={t.services[service]}
									target="_blank"
									rel="noopener noreferrer"
									className="flex size-11 items-center justify-center rounded-leaf border-[1.5px] border-sage bg-bg text-btn-primary-bg transition-colors hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
								>
									<Icon
										name={service === "scholar" ? "student-v2" : service}
										className="size-6"
									/>
								</a>
							</li>
						))}
					</ul>
				</div>
			)}
		</article>
	);
}
