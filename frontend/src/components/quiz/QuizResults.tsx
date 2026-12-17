import type { Ref } from "react";
import type { Translations } from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format.ts";
import { rankTypes } from "../../lib/quiz/scoring.ts";
import type { Profile, ProgramMatch, Scores } from "../../lib/quiz/types.ts";
import {
	primaryButtonClassInverse,
	secondaryButtonClassInverse,
} from "./quizStyles.ts";
import ShareResults from "./ShareResults";

type QuizResultsProps = {
	profileHeadingRef: Ref<HTMLHeadingElement>;
	t: Translations<"quiz">["quiz"];
	scores: Scores;
	profile: Profile;
	matches: readonly ProgramMatch[];
	onRetake: () => void;
};

function programName(t: Translations<"quiz">["quiz"], slug: string): string {
	return slug in t.programs
		? t.programs[slug as keyof typeof t.programs]
		: slug;
}

function reasonFor(
	t: Translations<"quiz">["quiz"],
	match: ProgramMatch,
	scores: Scores,
) {
	const lines = [
		formatMessage(t.results.reasonType, {
			type: t.types[match.strongestType].name,
			score: scores[match.strongestType],
		}),
	];
	if (match.matchedSubjects.length > 0) {
		lines.push(
			formatMessage(t.results.reasonSubjects, {
				subjects: match.matchedSubjects
					.map((subject) => t.preferences.subjects.options[subject])
					.join(", "),
			}),
		);
	}
	return lines.join(" ");
}

export default function QuizResults({
	profileHeadingRef,
	t,
	scores,
	profile,
	matches,
	onRetake,
}: QuizResultsProps) {
	const ranked = rankTypes(scores);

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
					{profile.top.map((type) => t.types[type].name).join(" + ")}
				</p>
				{profile.top.map((type) => (
					<p key={type} className="font-sans text-text">
						{t.types[type].description}
					</p>
				))}
				{profile.flat ? (
					<p className="rounded-leaf bg-alt p-4 font-sans text-sm text-text">
						{t.results.flat}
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
					{ranked.map((type) => (
						<div
							key={type}
							className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3"
						>
							<dt className="font-sans text-sm text-text">
								{t.types[type].name}
							</dt>
							<dd
								className="h-3 overflow-hidden rounded-full bg-sage"
								aria-hidden="true"
							>
								<div
									className="h-full rounded-full bg-btn-primary-bg"
									style={{ width: `${scores[type]}%` }}
								/>
							</dd>
							<dd className="text-right font-sans text-sm font-bold text-text">
								{scores[type]}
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
					{matches.map((match) => (
						<li
							key={match.program.slug}
							className="flex flex-col gap-2 rounded-leaf border border-text bg-surface p-4 shadow-lg"
						>
							<div className="flex flex-wrap items-baseline justify-between gap-2">
								<h3 className="font-sans text-lg font-bold text-text">
									{programName(t, match.program.slug)}
								</h3>
								<span className="font-sans font-bold text-muted">
									{formatMessage(t.results.match, { percent: match.percent })}
								</span>
							</div>
							<p className="font-sans text-sm text-text">
								{reasonFor(t, match, scores)}
							</p>
							{match.misses.length > 0 ? (
								<p className="font-sans text-sm font-bold text-muted italic">
									{formatMessage(t.results.filterMiss, {
										filters: match.misses
											.map((miss) => t.results.filters[miss])
											.join(", "),
									})}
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
						text={[
							profile.top.map((type) => t.types[type].name).join(" + "),
							...matches.map(
								(m) =>
									programName(t, m.program.slug) +
									" · " +
									formatMessage(t.results.match, { percent: m.percent }),
							),
						].join("\n")}
					/>
				</div>
				<p className="font-sans text-xs text-muted">{t.results.attribution}</p>
			</div>
		</div>
	);
}
