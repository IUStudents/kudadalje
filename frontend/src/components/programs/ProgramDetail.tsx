import {
	getRouteApi,
	Link,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { type ProgramDetailData, programFacts } from "../../data/programs";
import { getUniversityBySlug } from "../../data/universities";
import BaseLayout from "../../layouts/BaseLayout";
import { resolveBookmarkIntent } from "../../lib/bookmarkIntent";
import type { BookmarkLocator } from "../../lib/bookmarkTarget";
import type { Locale, Translations } from "../../lib/locale";
import { useBookmarks } from "../../lib/useBookmarks";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import BookmarkButton, { type BookmarkControl } from "../ui/BookmarkButton";
import Container from "../ui/Container";
import ProgramLists from "./ProgramLists";

/** Programs without an id exist only in the API and cannot be saved or compared yet. */
export type ProgramView = Pick<
	ProgramDetailData,
	"name" | "university" | "abbreviation" | "faculty" | "details"
> &
	Partial<Pick<ProgramDetailData, "id" | "bookmarkKey">> & {
		description?: string;
	};

const localeRoute = getRouteApi("/{-$locale}");

type ProgramDetailProps = {
	uni: string;
	faculty: string;
	slug: string;
	locale: Locale;
	program: ProgramView;
	copy: Translations<"programDetail">["programDetail"];
};

const sectionHeading =
	"mb-6 font-display text-[27px] font-semibold leading-[1.17] lg:text-[34px]";
const card = "rounded-campus border-[1.5px] border-sage bg-surface";

export default function ProgramDetail({
	uni,
	faculty,
	slug,
	locale,
	program,
	copy,
}: ProgramDetailProps) {
	const heading = useRouteHeadingFocus();
	const navigate = useNavigate();
	const rawBookmarkIntent = useLocation({
		select: (location) => location.state.bookmarkIntent,
	});
	const { bookmark } = localeRoute.useLoaderData().t.common;
	const locator = useMemo<BookmarkLocator>(
		() => ({
			type: "program",
			universitySlug: uni,
			facultySlug: faculty,
			programSlug: slug,
		}),
		[faculty, slug, uni],
	);
	const bookmarkVisit = useBookmarks(locator);
	const [feedback, setFeedback] = useState<string>();
	const consumedIntent = useRef(false);
	const resolvedIntent = useMemo(
		() => resolveBookmarkIntent(rawBookmarkIntent, locale),
		[locale, rawBookmarkIntent],
	);

	const bookmarkControl = useMemo<BookmarkControl>(() => {
		if (bookmarkVisit.status === "guest") {
			return {
				status: "guest",
				intent: {
					locator,
					source: "program",
					label: program.name,
				},
			};
		}
		if (
			bookmarkVisit.status === "ready" ||
			bookmarkVisit.status === "pending"
		) {
			return {
				status: "ready",
				saved: bookmarkVisit.saved,
				pending: bookmarkVisit.status === "pending",
				feedback,
				onActivate: () => bookmarkVisit.setSaved(!bookmarkVisit.saved),
			};
		}
		return { status: bookmarkVisit.status };
	}, [bookmarkVisit, feedback, locator, program.name]);

	useEffect(() => {
		if (consumedIntent.current || !rawBookmarkIntent) return;
		if (!resolvedIntent) {
			consumedIntent.current = true;
			void navigate({ state: {}, replace: true });
			return;
		}
		const matches =
			resolvedIntent.source === "program" &&
			resolvedIntent.locator.type === "program" &&
			resolvedIntent.locator.universitySlug === uni &&
			resolvedIntent.locator.facultySlug === faculty &&
			resolvedIntent.locator.programSlug === slug;
		if (!matches) return;
		if (
			bookmarkVisit.status === "checking" ||
			bookmarkVisit.status === "loading" ||
			bookmarkVisit.status === "pending"
		)
			return;
		consumedIntent.current = true;
		const save = async () => {
			try {
				if (bookmarkVisit.status === "failed")
					setFeedback(bookmark.readFailure);
				else if (bookmarkVisit.status === "unavailable")
					setFeedback(bookmark.unavailable);
				else if (bookmarkVisit.status === "ready" && !bookmarkVisit.saved) {
					await bookmarkVisit.setSaved(true);
					setFeedback(bookmark.added);
				}
			} catch {
				setFeedback(bookmark.writeFailure);
			} finally {
				void navigate({ state: {}, replace: true });
			}
		};
		void save();
	}, [
		bookmark,
		bookmarkVisit,
		faculty,
		navigate,
		rawBookmarkIntent,
		resolvedIntent,
		slug,
		uni,
	]);

	const { details } = program;
	const insight = details.verifiedInsight;
	const localFaculty = getUniversityBySlug(uni)?.faculties.find(
		({ id }) => id === faculty,
	);
	const tabLabel = localFaculty?.tabLabel[locale] ?? program.faculty;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-19 pb-16 text-text wrap-anywhere lg:pt-22 lg:pb-26">
				<Container>
					<Link
						to="/{-$locale}/universities/$uni"
						params={{ locale: locale === "en" ? "en" : undefined, uni }}
						search={{ faculty }}
						hash={program.id ? `program-${program.id}` : `program-${slug}`}
						className="inline-flex min-h-11 items-center gap-2 rounded-leaf font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
					>
						<span aria-hidden="true">‹</span>
						{copy.back} · {program.abbreviation}
						{tabLabel && ` / ${tabLabel}`}
					</Link>

					<div className="mt-6 lg:mt-8">
						<div className="flex items-start gap-2 lg:gap-4">
							<h1
								ref={heading}
								tabIndex={-1}
								className="min-w-0 font-display text-[40px] font-semibold leading-[1.17] lg:text-[60px]"
							>
								{program.name}
							</h1>
							{program.bookmarkKey && (
								<div className="mt-px lg:mt-3.25">
									<BookmarkButton
										bookmark={bookmarkControl}
										name={program.name}
										variant="title"
										labels={copy.bookmark}
									/>
								</div>
							)}
						</div>
						<span className="sr-only" role="status">
							{feedback}
						</span>
						<p className="mt-4 text-lg text-muted lg:text-[19px]">
							{program.university} · {program.faculty}
						</p>
						{program.description && (
							<p className="mt-4 max-w-prose">{program.description}</p>
						)}
						{program.id && (
							<Link
								to="/{-$locale}/compare"
								params={{ locale: locale === "en" ? "en" : undefined }}
								state={{ compareIntent: { uni, faculty, program: slug } }}
								className="mt-4 inline-flex min-h-11 items-center rounded-leaf border-2 border-btn-secondary-border bg-btn-secondary-bg px-5 font-bold text-btn-secondary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
							>
								{copy.compare}
							</Link>
						)}
					</div>

					<section className="mt-12 lg:mt-17">
						<h2 className={sectionHeading}>{copy.study}</h2>
						<dl
							className={`${card} grid divide-y divide-sage px-4 py-1 lg:grid-cols-5 lg:divide-x lg:divide-y-0 lg:px-0 lg:py-5`}
						>
							{programFacts.map((key) => (
								<div key={key} className="py-1.5 lg:px-6 lg:py-0">
									<dt className="text-sm font-bold text-muted">
										{copy.facts[key]}
									</dt>
									<dd className="lg:mt-3 lg:text-[19px]">
										{details[key]?.toString() || copy.unavailable}
									</dd>
								</div>
							))}
						</dl>
					</section>

					<section className="mt-10 lg:mt-14">
						<h2 className={sectionHeading}>{copy.prosAndCons}</h2>
						<div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
							<ProgramLists details={details} copy={copy} />
						</div>
					</section>

					{insight?.text && insight.source && insight.url && (
						<section className={`${card} mt-6 p-5`}>
							<h2 className="font-display text-[23px] font-semibold">
								{copy.insight}
							</h2>
							<p className="mt-4">{insight.text}</p>
							<a
								href={insight.url}
								className="mt-2 inline-flex min-h-11 items-center text-sm text-muted underline focus-visible:outline-2"
							>
								{copy.source} · {insight.source}
							</a>
						</section>
					)}
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
