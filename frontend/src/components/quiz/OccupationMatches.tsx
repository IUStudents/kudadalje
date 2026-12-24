import { Link } from "@tanstack/react-router";
import type { Locale } from "../../lib/locale";
import type { OccupationSummary, QuizCopy } from "../../lib/quiz/resultSummary";
import type { QuizResultStatus } from "../../lib/quiz/useQuizResult";
import OccupationCard from "./OccupationCard";
import {
	primaryButtonClass,
	secondaryButtonClassInverse,
} from "./quizStyles.ts";

type OccupationMatchesProps = {
	occupations: readonly OccupationSummary[];
	status: QuizResultStatus;
	onRetry: () => void;
	locale: Locale;
	t: QuizCopy["results"];
	/** Level of the section heading. */
	level: 2 | 3;
};

export default function OccupationMatches({
	occupations,
	status,
	onRetry,
	locale,
	t,
	level,
}: OccupationMatchesProps) {
	const Heading = level === 2 ? "h2" : "h3";
	const universities = (
		<Link
			to="/{-$locale}/universities"
			params={{ locale: locale === "en" ? "en" : undefined }}
			className={secondaryButtonClassInverse}
		>
			{t.universities}
		</Link>
	);
	const notice =
		"flex flex-col items-start gap-4 rounded-campus border-[1.5px] border-sage bg-surface p-4 text-text lg:p-6";

	return (
		<section className="flex flex-col gap-4">
			<Heading className="font-display text-2xl font-semibold text-text">
				{t.occupationsHeading}
			</Heading>
			<p role="status" className="sr-only">
				{status === "loading" && t.loading}
			</p>
			{status === "loading" ? (
				<div aria-hidden="true" className="flex flex-col gap-4">
					{[0, 1, 2].map((key) => (
						<div
							key={key}
							className="h-64 rounded-campus border-[1.5px] border-sage bg-alt motion-safe:animate-pulse"
						/>
					))}
				</div>
			) : status === "error" ? (
				<div className={notice}>
					<p role="alert">{t.errorText}</p>
					<div className="flex flex-wrap gap-3">
						<button
							type="button"
							onClick={onRetry}
							className={primaryButtonClass}
						>
							{t.retry}
						</button>
						{universities}
					</div>
				</div>
			) : occupations.length ? (
				<ol className="flex flex-col gap-4">
					{occupations.map((occupation) => (
						<OccupationCard
							key={occupation.slug}
							occupation={occupation}
							locale={locale}
							t={t}
							level={level === 2 ? 3 : 4}
						/>
					))}
				</ol>
			) : (
				<div className={notice}>
					<p>{t.empty}</p>
					{universities}
				</div>
			)}
		</section>
	);
}
