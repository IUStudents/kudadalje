import { useQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import { ApiError, sharedQuizResultOptions } from "../../lib/api.ts";
import { useAuth } from "../../lib/auth.tsx";
import { formatMessage } from "../../lib/quiz/format.ts";
import { buildQuizResultSummary } from "../../lib/quiz/resultSummary.ts";
import { getProfile } from "../../lib/quiz/scoring.ts";
import type { Scores } from "../../lib/quiz/types.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus.ts";
import Footer from "../footer/Footer.tsx";
import Header from "../header/Header.tsx";
import Container from "../ui/Container.tsx";
import OccupationMatches from "./OccupationMatches.tsx";
import {
	primaryButtonClass,
	primaryButtonClassInverse,
	secondaryButtonClassInverse,
} from "./quizStyles.ts";
import ShareResults from "./ShareResults.tsx";

const sharedRoute = getRouteApi("/{-$locale}/quiz/results/$resultId");

export default function SharedQuizResultPage() {
	const {
		locale,
		t: { quiz: t },
	} = sharedRoute.useLoaderData();
	const { resultId } = sharedRoute.useParams();
	const pageHeading = useRouteHeadingFocus();
	const { user, status: authStatus, verified } = useAuth();
	const isSignedIn = verified && authStatus === "authenticated" && !!user;
	const { data, isPending, error, refetch } = useQuery({
		...sharedQuizResultOptions(resultId, locale),
		enabled: typeof window !== "undefined",
	});

	const scores = useMemo<Scores | null>(
		() =>
			data
				? {
						R: data.scores.r,
						I: data.scores.i,
						A: data.scores.a,
						S: data.scores.s,
						E: data.scores.e,
						C: data.scores.c,
					}
				: null,
		[data],
	);
	const summary = useMemo(
		() =>
			data && scores
				? buildQuizResultSummary(
						t,
						scores,
						getProfile(scores),
						data.occupations,
						locale,
					)
				: null,
		[data, locale, scores, t],
	);
	const savedDate = useMemo(
		() =>
			data
				? new Date(data.createdAt).toLocaleDateString(locale, {
						dateStyle: "medium",
					})
				: undefined,
		[data, locale],
	);
	const getShareUrl = useCallback(async () => window.location.href, []);
	const cachedShareUrl =
		isSignedIn && typeof window !== "undefined"
			? window.location.href
			: undefined;
	const localeParam = locale === "en" ? ("en" as const) : undefined;
	const takeQuizLink = (
		<Link
			to="/{-$locale}/quiz"
			params={{ locale: localeParam }}
			className={secondaryButtonClassInverse}
		>
			{t.shared.takeQuiz}
		</Link>
	);
	const noticeCard =
		"flex flex-col items-start gap-4 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8";

	let body = null;
	if (isPending && !error) {
		body = (
			<p role="status" className="text-lg text-muted">
				{t.shared.loading}
			</p>
		);
	} else if (error instanceof ApiError && error.status === 410) {
		body = (
			<div className={noticeCard}>
				<h2 className="font-display text-2xl font-semibold">
					{t.shared.expiredTitle}
				</h2>
				<p className="text-muted">{t.shared.expiredText}</p>
				{takeQuizLink}
			</div>
		);
	} else if (
		error instanceof ApiError &&
		(error.status === 400 || error.status === 404)
	) {
		body = (
			<div className={noticeCard}>
				<h2 className="font-display text-2xl font-semibold">
					{t.shared.notFoundTitle}
				</h2>
				<p className="text-muted">{t.shared.notFoundText}</p>
				{takeQuizLink}
			</div>
		);
	} else if (error || !summary) {
		body = (
			<div className={noticeCard}>
				<h2 className="font-display text-2xl font-semibold">
					{t.shared.errorTitle}
				</h2>
				<p role="alert" className="text-muted">
					{t.shared.errorText}
				</p>
				<div className="flex flex-wrap gap-3">
					<button
						type="button"
						onClick={() => void refetch()}
						className={primaryButtonClass}
					>
						{t.results.retry}
					</button>
					{takeQuizLink}
				</div>
			</div>
		);
	} else {
		body = (
			<div className="flex flex-col gap-10">
				{savedDate && (
					<p className="font-sans text-sm font-bold text-muted">
						{formatMessage(t.shared.savedOn, { date: savedDate })}
					</p>
				)}
				<section
					aria-labelledby="shared-quiz-profile-heading"
					className="flex flex-col gap-3"
				>
					<h2
						id="shared-quiz-profile-heading"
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
					aria-labelledby="shared-quiz-scores-heading"
					className="flex flex-col gap-3"
				>
					<h2
						id="shared-quiz-scores-heading"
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
					status="ready"
					onRetry={() => void refetch()}
					locale={locale}
					t={t.results}
					level={2}
				/>

				<div className="flex flex-col gap-4">
					<div className="flex w-full flex-row flex-wrap gap-4">
						<Link
							to="/{-$locale}/quiz"
							params={{ locale: localeParam }}
							className={`${secondaryButtonClassInverse} flex-1 py-3`}
						>
							{t.shared.takeQuiz}
						</Link>
						<ShareResults
							className={`${primaryButtonClassInverse} flex-1 py-3`}
							label={t.results.share}
							summary={summary}
							t={t}
							locale={locale}
							getShareUrl={isSignedIn ? getShareUrl : undefined}
							cachedShareUrl={cachedShareUrl}
						/>
					</div>
					<p className="font-sans text-xs text-muted">{t.results.source}</p>
					<p className="font-sans text-xs text-muted">
						{t.results.attribution}
					</p>
				</div>
			</div>
		);
	}

	return (
		<BaseLayout>
			<Header />
			<div className="quiz-layout" data-quiz-active="">
				<Container className="flex min-h-dvh flex-col pt-16 lg:pt-18">
					<div className="m-auto w-full py-12">
						<h1
							ref={pageHeading}
							tabIndex={-1}
							className="mb-4 font-display text-4xl font-semibold text-text"
						>
							{t.shared.heading}
						</h1>
						<hr className="mb-4 w-full text-text/25" />
						{body}
					</div>
				</Container>
			</div>
			<Footer />
		</BaseLayout>
	);
}
