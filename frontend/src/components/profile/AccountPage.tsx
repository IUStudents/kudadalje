import { getRouteApi, Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import BaseLayout from "../../layouts/BaseLayout";
import { useAuth } from "../../lib/auth";
import { buildLoginRedirect } from "../../lib/authRedirect";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";

const localeRoute = getRouteApi("/{-$locale}");

type AccountLayoutProps = {
	title: string;
	actions?: ReactNode;
	children: ReactNode;
};

export function AccountLayout({
	title,
	actions,
	children,
}: AccountLayoutProps) {
	const heading = useRouteHeadingFocus();
	return (
		<BaseLayout>
			<Header />
			<main className="academic-pattern-page min-h-dvh pt-24.5 pb-11 lg:pt-30.5 lg:pb-16">
				<Container>
					<div className="mb-5 flex flex-wrap items-center justify-between gap-2 lg:mb-7">
						<h1
							ref={heading}
							tabIndex={-1}
							className="rounded-sm font-display text-[28px] leading-tight font-semibold text-text focus-visible:outline-text sm:text-[32px] lg:text-[48px]"
						>
							{title}
						</h1>
						{actions}
					</div>
					{children}
				</Container>
			</main>
			<Footer />
		</BaseLayout>
	);
}

export default function AccountPage({
	title,
	actions,
	children,
	publicView = false,
}: AccountLayoutProps & { publicView?: boolean }) {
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

	const { user, status } = useAuth();
	const redirect = useLocation({
		select: (location) => buildLoginRedirect(location),
	});

	if (loaded?.locale !== locale) return null;
	const { profile: t } = loaded.t;
	return (
		<AccountLayout
			title={title}
			actions={status === "authenticated" && user ? actions : undefined}
		>
			{publicView ? (
				children
			) : status === "loading" ? (
				<p role="status" className="text-lg text-muted">
					{t.dashboard.loading}
				</p>
			) : user ? (
				children
			) : (
				<div className="flex flex-wrap items-center justify-between gap-5 rounded-campus border-[1.5px] border-sage bg-surface p-6 lg:p-8">
					<p className="text-lg text-text">{t.guest}</p>
					<Link
						to="/{-$locale}/login"
						params={{ locale: locale === "en" ? "en" : undefined }}
						search={redirect ? { redirect } : {}}
						className="flex h-13 w-full cursor-pointer items-center justify-center rounded-leaf border-2 border-btn-primary-border bg-btn-primary-bg px-5 text-center font-sans text-[16px] font-bold text-btn-primary-text shadow-[0_4px_10px_rgba(0,0,0,0.20)] transition-[filter,transform] hover:brightness-95 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text sm:w-auto"
					>
						{common.header.login}
					</Link>
				</div>
			)}
		</AccountLayout>
	);
}
