import { Link, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { getUniversityBySlug } from "../../data/universities";
import BaseLayout from "../../layouts/BaseLayout";
import type { Locale, Translations } from "../../lib/locale.ts";
import { programReturnTarget } from "../../lib/navigationHistory";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import BookmarkButton from "../ui/BookmarkButton";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import CampusOverview from "./CampusOverview";
import FacultyPrograms from "./FacultyPrograms";
import UniversityForum from "./UniversityForum";

type UniversityDetailProps = {
	uni: string;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
};

export default function UniversityDetail({
	uni: slug,
	locale,
	t,
}: UniversityDetailProps) {
	const { universityDetail: detailCopy } = t;
	const university = getUniversityBySlug(slug);
	const heading = useRouteHeadingFocus();
	const programAnchor = useLocation({ select: programReturnTarget });
	useEffect(() => {
		if (programAnchor) {
			// The router handles scrolling. Resume keyboard navigation on the same card.
			document
				.getElementById(programAnchor)
				?.querySelector("a")
				?.focus({ preventScroll: true });
		}
	}, [programAnchor]);

	if (!university) {
		return (
			<BaseLayout>
				<Header locale={locale} />
				<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
					<Container>
						<h1
							ref={heading}
							tabIndex={-1}
							className="font-display text-[40px] font-semibold leading-[47px] text-text lg:text-[64px] lg:leading-[75px]"
						>
							{detailCopy.notFound.heading}
						</h1>
						<p className="mt-4 text-lg text-muted">
							{detailCopy.notFound.body}
						</p>
						<div className="mt-8">
							<Link
								to="/{-$locale}/universities"
								className="inline-flex min-h-11 items-center gap-2 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline"
							>
								<Icon
									name="arrow-right"
									width={18}
									height={18}
									className="rotate-180"
								/>
								{detailCopy.notFound.backLink}
							</Link>
						</div>
					</Container>
				</main>
				<Footer locale={locale} />
			</BaseLayout>
		);
	}

	const uniName = university.name[locale] || university.name.en;
	const uniFullName = university.fullName[locale] || university.fullName.en;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="flex min-h-dvh flex-col pt-[80px] lg:pt-[96px]">
				<Container>
					{/* Back link */}
					<div className="pt-6">
						<Link
							to="/{-$locale}/universities"
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf px-3 font-sans text-base font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							<span aria-hidden="true">‹</span> {detailCopy.backToUniversities}
						</Link>
					</div>

					{/* University Name */}
					<div className="mt-4 flex items-start justify-between gap-3">
						<h1
							ref={programAnchor ? undefined : heading}
							tabIndex={-1}
							className="min-w-0 wrap-anywhere font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[48px] lg:leading-[56px]"
						>
							{uniFullName}
						</h1>
						<BookmarkButton variant="compact" id={slug} name={uniFullName} />
					</div>

					<CampusOverview
						university={university}
						locale={locale}
						copy={detailCopy}
					/>

					<FacultyPrograms university={university} locale={locale} t={t} />
				</Container>
				<UniversityForum slug={slug} uniName={uniName} locale={locale} t={t} />
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
