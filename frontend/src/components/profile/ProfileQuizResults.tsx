import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import { quizPrograms, quizQuestions } from "../../lib/quiz/content";
import { formatMessage } from "../../lib/quiz/format";
import {
	computeScores,
	getProfile,
	rankPrograms,
	rankTypes,
} from "../../lib/quiz/scoring";
import { useQuizState } from "../../lib/quiz/useQuizState";
import ShareResults from "../quiz/ShareResults";
import EmptyState from "./EmptyState";

const buttonClass =
	"inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf border-[1.5px] border-muted px-3 font-bold text-muted hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2";
const cardClass =
	"rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-7";

export default function ProfileQuizResults() {
	const { profile: t, quiz } = getTranslations(defaultLocale);
	const { state, reset } = useQuizState();
	const { account } = useDemoSession();
	const [review, setReview] = useState(false);
	const result = account?.latest?.quiz;
	const inProgress =
		state.step.kind !== "results" &&
		(state.step.kind !== "intro" || Object.keys(state.answers).length > 0);
	if (!result)
		return (
			<EmptyState
				title={t.noResults}
				description={t.noQuiz}
				href="/quiz"
				action={inProgress ? quiz.intro.resume : t.take}
			/>
		);
	const scores = computeScores(quizQuestions, result.answers);
	const profile = getProfile(scores);
	const interests = profile.top
		.map((type) => quiz.types[type].name)
		.join(" + ");
	const matches = rankPrograms(quizPrograms, scores, result.preferences).map(
		({ program, percent }) => ({
			name:
				quiz.programs[program.slug as keyof typeof quiz.programs] ??
				program.slug,
			match: formatMessage(quiz.results.match, { percent }),
		}),
	);
	const text = [
		interests,
		...matches.map(({ name, match }) => `${name} · ${match}`),
	].join("\n");

	return (
		<article className={cardClass}>
			<p className="text-sm font-bold text-muted">
				{t.latest} ·{" "}
				{account?.latest &&
					new Date(account.latest.time).toLocaleDateString(defaultLocale, {
						dateStyle: "medium",
						timeZone: account.timeZone,
					})}
			</p>
			<h2 className="mt-1 font-display text-3xl font-semibold">{interests}</h2>
			<h3 className="mt-5 font-bold">{quiz.results.programsHeading}</h3>
			<ol className="mt-2 divide-y divide-sage border-y border-sage">
				{matches.map(({ name, match }) => (
					<li
						key={name}
						className="flex flex-wrap items-baseline justify-between gap-x-4 py-3"
					>
						{name}
						<span className="font-bold text-muted">{match}</span>
					</li>
				))}
			</ol>
			<div className="mt-5 flex flex-wrap gap-2">
				<button
					type="button"
					aria-expanded={review}
					onClick={() => setReview(!review)}
					className={buttonClass}
				>
					{t.review}
				</button>
				<ShareResults label={t.share} text={text} className={buttonClass} />
				<Link
					to="/quiz"
					onClick={(event) => {
						if (
							!inProgress &&
							!event.ctrlKey &&
							!event.metaKey &&
							!event.shiftKey &&
							!event.altKey
						)
							reset();
					}}
					className={buttonClass}
				>
					{inProgress ? quiz.intro.resume : t.retake}
				</Link>
			</div>
			{review && (
				<div className="mt-5 border-t border-sage pt-4">
					<h3 className="font-bold">{quiz.results.scoresHeading}</h3>
					<dl className="my-3 grid gap-2">
						{rankTypes(scores).map((type) => (
							<div key={type} className="flex justify-between gap-2">
								<dt>{quiz.types[type].name}</dt>
								<dd className="font-bold text-muted">{scores[type]}/100</dd>
							</div>
						))}
					</dl>
					{profile.flat ? (
						<p>{quiz.results.flat}</p>
					) : (
						profile.top.map((type) => (
							<p key={type}>{quiz.types[type].description}</p>
						))
					)}
				</div>
			)}
		</article>
	);
}
