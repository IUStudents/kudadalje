import { useQueryClient } from "@tanstack/react-query";
import { type Ref, useCallback, useMemo, useState } from "react";
import { localizeHref } from "../../data/navigation";
import {
	profileKey,
	saveQuizResult,
	UnauthenticatedError,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useDemoSession } from "../../lib/demoSession";
import type { Locale, Translations } from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format.ts";
import { authStudentName, studentName } from "../../lib/quiz/resultSummary";
import type { Preferences, Scores } from "../../lib/quiz/types.ts";
import { useQuizResult } from "../../lib/quiz/useQuizResult.ts";
import OccupationMatches from "./OccupationMatches.tsx";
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
	preferences: Preferences;
	onRetake: () => void;
};

export default function QuizResults({
	locale,
	profileHeadingRef,
	t,
	scores,
	preferences,
	onRetake,
}: QuizResultsProps) {
	const { user, status: authStatus, verified, expireSession } = useAuth();
	const { viewer } = useDemoSession();
	const queryClient = useQueryClient();
	const { summary, status, retry } = useQuizResult(
		t,
		scores,
		preferences,
		locale,
	);
	const isSignedIn = verified && authStatus === "authenticated" && !!user;
	const attemptKey = useMemo(
		() =>
			user ? JSON.stringify({ userId: user.id, scores, preferences }) : null,
		[user, scores, preferences],
	);
	const [savedLink, setSavedLink] = useState<{
		key: string;
		id: string;
	} | null>(null);
	const savedId =
		savedLink && attemptKey && savedLink.key === attemptKey
			? savedLink.id
			: undefined;
	const buildUrl = useCallback(
		(resultId: string) =>
			`${window.location.origin}${localizeHref(`/quiz/results/${resultId}`, locale)}`,
		[locale],
	);
	const cachedShareUrl =
		savedId && typeof window !== "undefined" ? buildUrl(savedId) : undefined;
	const getShareUrl = useCallback(async () => {
		if (!attemptKey) throw new UnauthenticatedError();
		if (savedId) return buildUrl(savedId);
		try {
			const created = await saveQuizResult(scores, preferences);
			setSavedLink({ key: attemptKey, id: created.id });
			void queryClient.invalidateQueries({ queryKey: profileKey });
			return buildUrl(created.id);
		} catch (error) {
			if (error instanceof UnauthenticatedError) expireSession();
			throw error;
		}
	}, [
		attemptKey,
		buildUrl,
		expireSession,
		preferences,
		queryClient,
		savedId,
		scores,
	]);
	const pdfDisplayName = isSignedIn
		? authStudentName(user)
		: studentName(viewer);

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
				{summary.profile.code && (
					<p className="font-bold text-muted">
						{formatMessage(t.results.code, { code: summary.profile.code })}
					</p>
				)}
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

			<OccupationMatches
				occupations={summary.occupations}
				status={status}
				onRetry={retry}
				locale={locale}
				t={t.results}
				level={2}
			/>

			<div className="flex flex-col gap-4">
				<div className="flex w-full flex-row flex-wrap gap-4">
					<button
						type="button"
						className={`${secondaryButtonClassInverse} flex-1 py-3`}
						onClick={onRetake}
					>
						{t.results.retake}
					</button>
					{status === "ready" && (
						<ShareResults
							className={`${primaryButtonClassInverse} flex-1 py-3`}
							label={t.results.share}
							summary={summary}
							t={t}
							locale={locale}
							pdfDisplayName={pdfDisplayName}
							getShareUrl={isSignedIn ? getShareUrl : undefined}
							cachedShareUrl={cachedShareUrl}
						/>
					)}
				</div>
				<p className="font-sans text-xs text-muted">{t.results.source}</p>
				<p className="font-sans text-xs text-muted">{t.results.attribution}</p>
			</div>
		</div>
	);
}
