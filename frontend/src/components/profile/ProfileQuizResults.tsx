import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { localizeHref } from "../../data/navigation";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { quizQuestions } from "../../lib/quiz/content";
import { formatMessage } from "../../lib/quiz/format";
import { studentName } from "../../lib/quiz/resultSummary";
import { computeScores } from "../../lib/quiz/scoring";
import type { Likert, Preferences } from "../../lib/quiz/types";
import { useQuizResult } from "../../lib/quiz/useQuizResult";
import { useQuizState } from "../../lib/quiz/useQuizState";
import OccupationMatches from "../quiz/OccupationMatches";
import ShareResults from "../quiz/ShareResults";
import EmptyState from "./EmptyState";

const buttonClass =
	"inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf border-[1.5px] border-muted px-3 font-bold text-muted hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2";
const cardClass =
	"rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-7";

const localeRoute = getRouteApi("/{-$locale}");

export default function ProfileQuizResults() {
	const { locale } = localeRoute.useRouteContext();
	const [translations, setTranslations] = useState<{
		locale: Locale;
		t: Translations<"profile" | "quiz">;
	} | null>(null);
	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "quiz"])
			.then((t) => {
				if (active) setTranslations({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load quiz result translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);
	const { state, reset } = useQuizState();
	const { account } = useDemoSession();
	if (translations?.locale !== locale) return null;
	const { profile: t, quiz } = translations.t;
	const result = account?.latest?.quiz;
	const inProgress =
		state.step.kind !== "results" &&
		(state.step.kind !== "intro" || Object.keys(state.answers).length > 0);
	if (!account || !result)
		return (
			<EmptyState
				title={t.noResults}
				description={t.noQuiz}
				href={localizeHref("/quiz", locale)}
				action={inProgress ? quiz.intro.resume : t.take}
			/>
		);
	return (
		<LatestResult
			t={t}
			quiz={quiz}
			result={result}
			date={new Date(account.latest?.time ?? 0).toLocaleDateString(locale, {
				dateStyle: "medium",
				timeZone: account.timeZone,
			})}
			pdfDisplayName={studentName(account.profile)}
			locale={locale}
			inProgress={inProgress}
			onRetake={reset}
		/>
	);
}

type LatestResultProps = {
	t: Translations<"profile">["profile"];
	quiz: Translations<"quiz">["quiz"];
	result: { answers: Record<string, Likert>; preferences: Preferences };
	date: string;
	pdfDisplayName: string | undefined;
	locale: Locale;
	inProgress: boolean;
	onRetake: () => void;
};

function LatestResult({
	t,
	quiz,
	result,
	date,
	pdfDisplayName,
	locale,
	inProgress,
	onRetake,
}: LatestResultProps) {
	const [review, setReview] = useState(false);
	const scores = useMemo(
		() => computeScores(quizQuestions, result.answers),
		[result.answers],
	);
	const { summary, status, retry } = useQuizResult(
		quiz,
		scores,
		result.preferences,
		locale,
	);

	return (
		<article className={cardClass}>
			<p className="text-sm font-bold text-muted">
				{t.latest} · {date}
			</p>
			<h2 className="mt-1 font-display text-3xl font-semibold">
				{summary.profile.title}
			</h2>
			{summary.profile.code && (
				<p className="mt-1 font-bold text-muted">
					{formatMessage(quiz.results.code, { code: summary.profile.code })}
				</p>
			)}
			<div className="mt-6">
				<OccupationMatches
					occupations={summary.occupations}
					status={status}
					onRetry={retry}
					locale={locale}
					t={quiz.results}
					level={3}
				/>
			</div>
			<div className="mt-5 flex flex-wrap gap-2">
				<button
					type="button"
					aria-expanded={review}
					onClick={() => setReview(!review)}
					className={buttonClass}
				>
					{t.review}
				</button>
				{status === "ready" && (
					<ShareResults
						label={t.share}
						summary={summary}
						locale={locale}
						t={quiz}
						pdfDisplayName={pdfDisplayName}
						className={buttonClass}
					/>
				)}
				<Link
					to="/{-$locale}/quiz"
					params={{ locale: locale === "en" ? "en" : undefined }}
					onClick={(event) => {
						if (
							!inProgress &&
							!event.ctrlKey &&
							!event.metaKey &&
							!event.shiftKey &&
							!event.altKey
						)
							onRetake();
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
						{summary.scores.map(({ type, label, value }) => (
							<div key={type} className="flex justify-between gap-2">
								<dt>{label}</dt>
								<dd className="font-bold text-muted">{value}/100</dd>
							</div>
						))}
					</dl>
					{summary.profile.flatMessage ? (
						<p>{summary.profile.flatMessage}</p>
					) : (
						summary.profile.descriptions.map((description) => (
							<p key={description}>{description}</p>
						))
					)}
				</div>
			)}
		</article>
	);
}
