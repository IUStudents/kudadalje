import type { ReactNode } from "react";
import { authHrefs } from "../../data/navigation";
import BaseLayout from "../../layouts/BaseLayout";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Button from "../ui/Button";
import Container from "../ui/Container";
export default function AccountPage({
	title,
	actions,
	children,
	publicView = false,
}: {
	title: string;
	actions?: ReactNode;
	children: ReactNode;
	publicView?: boolean;
}) {
	const { viewer, ready, memoryOnly } = useDemoSession();
	const { profile: t, home } = getTranslations(defaultLocale);
	const heading = useRouteHeadingFocus();
	return (
		<BaseLayout>
			<Header locale={defaultLocale} />
			<main className="academic-pattern-page min-h-dvh pt-[98px] pb-11 lg:pt-[122px] lg:pb-16">
				<Container>
					<div className="mb-5 flex flex-wrap items-center justify-between gap-2 lg:mb-7">
						<h1
							ref={heading}
							tabIndex={-1}
							className="rounded-sm font-display text-[28px] leading-tight font-semibold text-text focus-visible:outline-text sm:text-[32px] lg:text-[48px]"
						>
							{title}
						</h1>
						{viewer && actions}
					</div>
					{memoryOnly && (
						<p role="status" className="mb-4 text-danger">
							{t.memory}
						</p>
					)}
					{ready &&
						(publicView || viewer ? (
							children
						) : (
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
						))}
				</Container>
			</main>
			<Footer locale={defaultLocale} />
		</BaseLayout>
	);
}
