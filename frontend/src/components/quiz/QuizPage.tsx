import { type ReactNode, useEffect, useMemo, useRef } from "react";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import { defaultLocale, getTranslations } from "../../lib/i18n.ts";
import {
	quizPrograms,
	quizQuestions,
	quizSubjects,
} from "../../lib/quiz/content.ts";
import { formatMessage } from "../../lib/quiz/format.ts";
import {
	computeScores,
	getProfile,
	rankPrograms,
} from "../../lib/quiz/scoring.ts";
import { type QuizStep, useQuizState } from "../../lib/quiz/useQuizState.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus.ts";
import Container from "../ui/Container.tsx";
import LikertQuestion from "./LikertQuestion.tsx";
import PreferenceStep from "./PreferenceStep.tsx";
import QuizIntro from "./QuizIntro.tsx";
import QuizProgress from "./QuizProgress.tsx";
import QuizResults from "./QuizResults.tsx";
import {
	primaryButtonClass,
	secondaryButtonClass,
	stepHeadingClass,
} from "./quizStyles.ts";

const POINTER_ADVANCE_MS = 250;

function stepKey(step: QuizStep): string {
	return step.kind === "question" ? `question-${step.index}` : step.kind;
}

export default function QuizPage() {
	const locale = defaultLocale;
	const t = getTranslations(locale).quiz;
	const pageHeading = useRouteHeadingFocus();
	const stepHeading = useRef<HTMLHeadingElement>(null);
	const { state, goTo, answer, setPreferences, reset } = useQuizState();
	const { step, answers, preferences } = state;
	const total = quizQuestions.length;
	// Steps after the 24 questions: preferences counts as one more.
	const totalSteps = total + 1;

	// Move focus to the new step's heading so screen readers announce it.
	// The first render is skipped; the page heading handles route focus.
	const currentKey = stepKey(step);
	const previousKey = useRef(currentKey);
	const advanceTimer = useRef<number | undefined>(undefined);
	useEffect(() => {
		window.clearTimeout(advanceTimer.current);
		if (previousKey.current === currentKey) return;
		previousKey.current = currentKey;
		stepHeading.current?.focus({ preventScroll: false });
	}, [currentKey]);

	const results = useMemo(() => {
		if (step.kind !== "results") return null;
		const scores = computeScores(quizQuestions, answers);
		return {
			scores,
			profile: getProfile(scores),
			matches: rankPrograms(quizPrograms, scores, preferences),
		};
	}, [step.kind, answers, preferences]);

	const firstUnanswered = quizQuestions.findIndex(
		(q) => answers[q.id] === undefined,
	);
	const hasProgress = Object.keys(answers).length > 0;

	let body: ReactNode;
	if (step.kind === "intro") {
		body = (
			<QuizIntro
				t={t}
				hasProgress={hasProgress}
				onStart={reset}
				onResume={() =>
					firstUnanswered === -1
						? goTo({ kind: "preferences" })
						: goTo({ kind: "question", index: firstUnanswered })
				}
			/>
		);
	} else if (step.kind === "question") {
		const question = quizQuestions[step.index];
		if (!question) {
			body = null;
		} else {
			const isLast = step.index === total - 1;
			const next = () =>
				isLast
					? goTo({ kind: "preferences" })
					: goTo({ kind: "question", index: step.index + 1 });
			const value = answers[question.id];
			body = (
				<div className="flex flex-col gap-8">
					<QuizProgress
						label={formatMessage(t.progress, {
							current: step.index + 1,
							total: totalSteps,
						})}
						current={step.index + 1}
						total={totalSteps}
					/>
					<h2 ref={stepHeading} tabIndex={-1} className="sr-only">
						{formatMessage(t.progress, {
							current: step.index + 1,
							total: totalSteps,
						})}
					</h2>
					<LikertQuestion
						key={question.id}
						t={t.likert}
						questionId={question.id}
						text={question.text[locale]}
						value={value}
						onAnswer={(choice) => answer(question.id, choice)}
						onPointerAnswer={() => {
							window.clearTimeout(advanceTimer.current);
							advanceTimer.current = window.setTimeout(
								next,
								POINTER_ADVANCE_MS,
							);
						}}
					/>
					<div className="flex gap-3">
						<button
							type="button"
							className={secondaryButtonClass}
							onClick={() =>
								step.index === 0
									? goTo({ kind: "intro" })
									: goTo({ kind: "question", index: step.index - 1 })
							}
						>
							{t.nav.back}
						</button>
						<button
							type="button"
							className={`${primaryButtonClass} flex-1 sm:flex-none`}
							disabled={value === undefined}
							onClick={next}
						>
							{t.nav.next}
						</button>
					</div>
				</div>
			);
		}
	} else if (step.kind === "preferences") {
		body = (
			<div className="flex flex-col gap-8">
				<QuizProgress
					label={formatMessage(t.progress, {
						current: totalSteps,
						total: totalSteps,
					})}
					current={totalSteps}
					total={totalSteps}
				/>
				<h2 ref={stepHeading} tabIndex={-1} className={stepHeadingClass}>
					{t.preferences.title}
				</h2>
				<PreferenceStep
					t={t.preferences}
					subjects={quizSubjects}
					value={preferences}
					onChange={setPreferences}
				/>
				<div className="flex gap-3">
					<button
						type="button"
						className={secondaryButtonClass}
						onClick={() => goTo({ kind: "question", index: total - 1 })}
					>
						{t.nav.back}
					</button>
					<button
						type="button"
						className={`${primaryButtonClass} flex-1 sm:flex-none`}
						disabled={firstUnanswered !== -1}
						onClick={() => goTo({ kind: "results" })}
					>
						{t.nav.results}
					</button>
				</div>
			</div>
		);
	} else if (results) {
		body = (
			<div className="flex flex-col gap-6">
				<h2 ref={stepHeading} tabIndex={-1} className={stepHeadingClass}>
					{t.results.title}
				</h2>
				<QuizResults
					t={t}
					scores={results.scores}
					profile={results.profile}
					matches={results.matches}
					onRetake={reset}
				/>
			</div>
		);
	}

	return (
		<BaseLayout title={`${t.title} · KudaDalje.info`}>
			<Container className="py-12">
				<div className="mx-auto max-w-2xl">
					<h1
						ref={pageHeading}
						tabIndex={-1}
						className="mb-8 font-display text-4xl font-semibold text-text"
					>
						{t.title}
					</h1>
					{body}
				</div>
			</Container>
		</BaseLayout>
	);
}
