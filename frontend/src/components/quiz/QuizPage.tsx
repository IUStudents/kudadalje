import { getRouteApi } from "@tanstack/react-router";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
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
import Footer from "../footer/Footer.tsx";
import Header from "../header/Header.tsx";
import Container from "../ui/Container.tsx";
import { Icon } from "../ui/Icon.tsx";
import LikertQuestion from "./LikertQuestion.tsx";
import PreferenceStep from "./PreferenceStep.tsx";
import QuizIntro from "./QuizIntro.tsx";
import QuizProgress from "./QuizProgress.tsx";
import QuizResults from "./QuizResults.tsx";
import {
	primaryButtonClass,
	primaryButtonClassInverse,
	secondaryButtonClassInverse,
	stepHeadingClass,
} from "./quizStyles.ts";

const localeRoute = getRouteApi("/{-$locale}");

function stepKey(step: QuizStep): string {
	return step.kind === "question" ? `question-${step.index}` : step.kind;
}

export default function QuizPage() {
	const { locale } = localeRoute.useRouteContext();
	const [translations, setTranslations] = useState<{
		locale: Locale;
		t: Translations<"quiz">;
	} | null>(null);
	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["quiz"])
			.then((t) => {
				if (active) setTranslations({ locale, t });
			})
			.catch((error: unknown) => {
				if (active) console.error("Failed to load quiz translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);
	const pageHeading = useRouteHeadingFocus();
	const stepHeading = useRef<HTMLHeadingElement>(null);
	const { state, goTo, answer, setPreferences, reset } = useQuizState();
	const { step, answers, preferences } = state;
	const t = translations?.t.quiz;
	const total = quizQuestions.length;
	// Steps after the 24 questions: preferences counts as one more.
	const totalSteps = total + 1;

	// Move focus to the new step's heading so screen readers announce it.
	// The first render is skipped; the page heading handles route focus.
	const currentKey = stepKey(step);
	const previousKey = useRef(currentKey);
	useEffect(() => {
		if (previousKey.current === currentKey) return;
		previousKey.current = currentKey;
		const showingResults = currentKey === "results";
		stepHeading.current?.focus({ preventScroll: showingResults });
		if (showingResults) {
			const reduceMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			window.scrollTo({
				top: 0,
				behavior: reduceMotion ? "instant" : "smooth",
			});
		}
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

	if (!t || translations.locale !== locale) return null;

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
					/>
					<div className="flex gap-3">
						<button
							type="button"
							className={`${secondaryButtonClassInverse} group flex-1 shadow-sm shadow-black/10 sm:flex-none hover:scale-[1.05]`}
							onClick={() =>
								step.index === 0
									? goTo({ kind: "intro" })
									: goTo({ kind: "question", index: step.index - 1 })
							}
						>
							<Icon
								name="arrow-left"
								className={`pe-2 size-6 transition-transform duration-200 ease-in-out ${value === undefined ? "" : "group-hover:-translate-x-1"}`}
							/>
							{step.index === 0 ? t.nav.exit : t.nav.back}
						</button>
						<button
							type="button"
							className={`${primaryButtonClassInverse} ${value === undefined ? "" : "group hover:scale-[1.05]"} shadow-sm shadow-black/25 flex-1 sm:flex-none`}
							disabled={value === undefined}
							onClick={next}
						>
							{t.nav.next}
							<Icon
								name="arrow-right"
								className={`ps-2 size-6 transition-transform duration-200 ease-in-out ${value === undefined ? "" : "group-hover:translate-x-1"}`}
							/>
						</button>
					</div>
				</div>
			);
		}
	} else if (step.kind === "preferences") {
		body = (
			<div className="flex flex-col gap-8">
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
						className={`${primaryButtonClass} group hover:scale-[1.05] flex-1 sm:flex-none`}
						disabled={firstUnanswered !== -1}
						onClick={() => goTo({ kind: "results" })}
					>
						{t.nav.results}
						<Icon
							name="results"
							className={`ps-2 size-6 transition-transform duration-200 ease-in-out group-hover:scale-[1.05]`}
						/>
					</button>
				</div>
			</div>
		);
	} else if (results) {
		body = (
			<div className="flex flex-col gap-8">
				<QuizResults
					locale={locale}
					profileHeadingRef={stepHeading}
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
		<BaseLayout>
			<Header />
			<div
				className="quiz-layout"
				data-quiz-active={step.kind !== "intro" ? "" : undefined}
			>
				<Container className="flex min-h-dvh flex-col pt-16 lg:pt-18">
					<div className="m-auto w-full py-12">
						<h1
							ref={pageHeading}
							tabIndex={-1}
							className="mb-4 font-display text-4xl font-semibold text-text"
						>
							{t.title}
						</h1>
						<hr className="w-full mb-4 text-text/25" />
						{body}
					</div>
				</Container>
			</div>
			<Footer />
		</BaseLayout>
	);
}
