import type { Ref } from "react";
import { useDemoSession } from "../../lib/demoSession";
import type { Locale, Translations } from "../../lib/locale.ts";
import {
	buildQuizResultSummary,
	studentName,
} from "../../lib/quiz/resultSummary";
import type { Profile, ProgramMatch, Scores } from "../../lib/quiz/types.ts";
import {
	primaryButtonClassInverse,
	secondaryButtonClassInverse,
} from "./quizStyles.ts";
import ShareResults from "./ShareResults";

type QuizResultsProps = {
	locale: Locale;
	profileHeadingRef: Ref<HTMLHeadingElement>;
	t: Translations<"quiz">["quiz"];
	scores: Scores;
	profile: Profile;
	matches: readonly ProgramMatch[];
	onRetake: () => void;
};

export default function QuizResults({
	locale,
	profileHeadingRef,
	t,
	scores,
	profile,
	matches,
	onRetake,
}: QuizResultsProps) {
	const { viewer } = useDemoSession();
	const summary = buildQuizResultSummary(t, scores, profile, matches);

	return (
		<div className="flex flex-col gap-10">
			<section
				aria-labelledby="quiz-profile-heading"
				className="flex flex-col gap-3"
			>
				<h2
					id="quiz-profile-heading"
					ref={profileHeadingRef}
					tabIndex={-1}
					className="font-sans text-xs font-bold uppercase tracking-wide text-muted/80"
				>
					{t.results.profile}
				</h2>
				<p className="font-display text-3xl font-bold italic uppercase text-text">
					{summary.profile.title}
				</p>
				{summary.profile.descriptions.map((description) => (
					<p key={description} className="font-sans text-text">
						{description}
					</p>
				))}
				{summary.profile.flatMessage ? (
					<p className="rounded-leaf bg-alt p-4 font-sans text-sm text-text">
						{summary.profile.flatMessage}
					</p>
				) : null}
			</section>

			<section
				aria-labelledby="quiz-scores-heading"
				className="flex flex-col gap-3"
			>
				<h2
					id="quiz-scores-heading"
					className="font-sans text-sm font-bold uppercase tracking-wide text-muted"
				>
					{t.results.scoresHeading}
				</h2>
				<dl className="flex flex-col gap-2">
					{summary.scores.map(({ type, label, value }) => (
						<div
							key={type}
							className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3"
						>
							<dt className="font-sans text-sm text-text">{label}</dt>
							<dd
								className="h-3 overflow-hidden rounded-full bg-sage"
								aria-hidden="true"
							>
								<div
									className="h-full rounded-full bg-btn-primary-bg"
									style={{ width: `${value}%` }}
								/>
							</dd>
							<dd className="text-right font-sans text-sm font-bold text-text">
								{value}
							</dd>
						</div>
					))}
				</dl>
			</section>

			<section
				aria-labelledby="quiz-programs-heading"
				className="flex flex-col gap-4"
			>
				<h2
					id="quiz-programs-heading"
					className="font-display text-2xl font-semibold text-text"
				>
					{t.results.programsHeading}
				</h2>
				<ol className="flex flex-col gap-4">
					{summary.programs.map((match) => (
						<li
							key={match.slug}
							className="flex flex-col gap-2 rounded-leaf border border-text bg-surface p-4 shadow-lg"
						>
							<div className="flex flex-wrap items-baseline justify-between gap-2">
								<h3 className="font-sans text-lg font-bold text-text">
									{match.name}
								</h3>
								<span className="font-sans font-bold text-muted">
									{match.matchLabel}
								</span>
							</div>
							<p className="font-sans text-sm text-text">{match.reason}</p>
							{match.filterWarning ? (
								<p className="font-sans text-sm font-bold text-muted italic">
									{match.filterWarning}
								</p>
							) : null}
						</li>
					))}
				</ol>
			</section>

			<div className="flex flex-col gap-4">
				<div className="flex w-full flex-row flex-wrap gap-4">
					<button
						type="button"
						className={`${secondaryButtonClassInverse} flex-1 py-3`}
						onClick={onRetake}
					>
						{t.results.retake}
					</button>
					<ShareResults
						className={`${primaryButtonClassInverse} flex-1 py-3`}
						label={t.results.share}
						summary={summary}
						t={t}
						locale={locale}
						pdfDisplayName={studentName(viewer)}
					/>
				</div>
				<p className="font-sans text-xs text-muted">{t.results.attribution}</p>
			</div>
		</div>
	);
}
