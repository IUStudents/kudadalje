import { Link } from "@tanstack/react-router";
import { authHrefs } from "../../data/navigation";
import type { PublicProfile } from "../../data/profiles";
import BaseLayout from "../../layouts/BaseLayout";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Button from "../ui/Button";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import ProfileActivity from "./ProfileActivity";
import ProfileCard from "./ProfileCard";

export default function ProfilePage({
	publicProfile,
}: {
	publicProfile?: PublicProfile;
}) {
	const { viewer } = useDemoSession();
	const profile = publicProfile ?? viewer;
	const { profile: t, home } = getTranslations(defaultLocale);
	const heading = useRouteHeadingFocus();

	return (
		<BaseLayout>
			<Header locale={defaultLocale} />
			<main className="academic-pattern-page min-h-dvh pt-[98px] pb-11 lg:pt-[122px] lg:pb-24">
				<Container>
					<div className="mb-5 flex flex-wrap items-center justify-between gap-2 lg:mb-7">
						<h1
							ref={heading}
							tabIndex={-1}
							className="rounded-sm font-display text-[28px] leading-tight font-semibold text-text focus-visible:outline-text sm:text-[32px] lg:text-[48px]"
						>
							{publicProfile ? t.public : t.mine}
						</h1>
						{!publicProfile && viewer && (
							<Link
								to="/profile/$username"
								params={{ username: viewer.username }}
								className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-2 sm:rounded-leaf sm:border-[1.5px] sm:border-muted sm:bg-surface sm:px-3 sm:hover:bg-alt sm:hover:no-underline lg:px-5 lg:text-base"
							>
								<Icon name="eye" className="size-5" />
								{t.viewPublic}
							</Link>
						)}
					</div>
					{profile && <ProfileCard profile={profile} locale={defaultLocale} />}
					{!publicProfile && viewer && <ProfileActivity viewer={viewer} />}
					{profile === null && (
						<div className="flex flex-wrap items-center justify-between gap-5 rounded-campus border-[1.5px] border-sage bg-surface p-6 lg:p-8">
							<p className="text-lg text-text">{t.guest}</p>
							<Button
								href={authHrefs.login}
								variant="primary-dark"
								className="sm:w-auto"
							>
								{home.header.login}
							</Button>
						</div>
					)}
				</Container>
			</main>
			<Footer locale={defaultLocale} />
		</BaseLayout>
	);
}
