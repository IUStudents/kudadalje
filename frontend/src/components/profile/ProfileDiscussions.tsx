import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { localizeHref } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import { discussionDate, getActivity, questionText } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format";
import { card } from "../ui/FormField";
import ForumAuthor from "../universities/ForumAuthor";
import ForumQuestionForm from "../universities/ForumQuestionForm";
import {
	QuestionDate,
	QuestionFooter,
	useQuestionManager,
} from "../universities/QuestionManagement";
import EmptyState from "./EmptyState";

const localeRoute = getRouteApi("/{-$locale}");

export default function ProfileDiscussions({
	mode,
}: {
	mode: "posts" | "replies";
}) {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setTranslations] = useState<{
		locale: Locale;
		t: Translations<"profile" | "universityDetail">;
	}>();
	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "universityDetail"]).then(
			(result) => {
				if (active) setTranslations({ locale, t: result });
			},
		);
		return () => {
			active = false;
		};
	}, [locale]);

	const { viewer } = useDemoSession();
	if (!viewer || loaded?.locale !== locale) return null;
	return (
		<DiscussionList
			key={viewer.username}
			username={viewer.username}
			mode={mode}
			locale={locale}
			translations={loaded.t}
		/>
	);
}

function DiscussionList({
	username,
	mode,
	locale,
	translations,
}: {
	username: string;
	mode: "posts" | "replies";
	locale: Locale;
	translations: Translations<"profile" | "universityDetail">;
}) {
	const { accounts } = useDemoSession();
	const {
		profile: t,
		universityDetail: { forum },
	} = translations;
	const { posts, replies } = getActivity(username, accounts);
	const manager = useQuestionManager(posts, forum.question);
	const items =
		mode === "posts"
			? posts.map(({ replies, ...thread }) => ({
					thread,
					comments: replies,
					date: thread.date,
					key: thread.id,
				}))
			: replies.map(({ thread, reply }) => ({
					thread,
					comments: [reply],
					date: reply.date,
					key: reply.id,
				}));
	return (
		<>
			{mode === "posts" && (
				<>
					<p role="status" className="font-bold text-text not-empty:mb-4">
						{manager.message}
					</p>
					{manager.dialog}
				</>
			)}
			{!items.length ? (
				mode === "posts" ? (
					<EmptyState
						actionRef={(node) => {
							manager.start.current = node;
						}}
						title={t.noPosts}
						description={t.noPostsText}
						href={localizeHref("/universities", locale)}
						action={t.explore}
					/>
				) : (
					<EmptyState
						title={t.noReplies}
						description={t.noRepliesText}
						href={localizeHref("/universities/unsa#forum", locale)}
						action={t.browse}
					/>
				)
			) : (
				<div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
					{items.map(({ thread, comments, date, key }) => {
						const university = getUniversityBySlug(thread.uni);
						if (!university) return null;
						const { title, content } = questionText(thread, locale);
						return (
							<article
								key={thread.uni + key}
								id={mode === "posts" ? thread.id : undefined}
								className={`${card} flex flex-col text-text`}
							>
								<div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
									<Link
										to="/{-$locale}/universities/$uni"
										params={{
											locale: locale === "en" ? "en" : undefined,
											uni: thread.uni,
										}}
										hash={thread.id}
										className="inline-flex min-h-11 items-center font-bold hover:underline focus-visible:outline-2"
									>
										{formatMessage(forum.heading, {
											university: university.name[locale],
										})}
									</Link>
									{date &&
										(mode === "posts" ? (
											<QuestionDate
												date={date}
												updatedAt={thread.updatedAt}
												copy={forum.question}
												locale={locale}
											/>
										) : (
											<time dateTime={date}>
												{discussionDate(date, locale)}
											</time>
										))}
								</div>
								{mode === "replies" && (
									<div className="text-sm">
										<ForumAuthor uni={thread.uni} item={thread} />
									</div>
								)}
								{mode === "posts" && manager.editing?.id === thread.id ? (
									<ForumQuestionForm
										slug={thread.uni}
										locale={locale}
										t={translations}
										question={manager.editing}
										{...manager.form}
									/>
								) : (
									<>
										<h2
											tabIndex={-1}
											className="mb-4 scroll-mt-28 focus-visible:outline-2 wrap-anywhere font-display text-[25px] font-semibold leading-tight lg:text-[28px]"
										>
											{title}
										</h2>
										{content && (
											<p className="mb-4 whitespace-pre-wrap wrap-anywhere">
												{content}
											</p>
										)}
									</>
								)}
								{comments.slice(0, 1).map((comment) => (
									<div key={comment.id} className="border-t border-sage pt-2">
										<p className="text-sm font-bold text-muted">
											{mode === "posts" ? (
												<ForumAuthor uni={thread.uni} item={comment} />
											) : (
												t.yourReply
											)}
										</p>
										<p className="mt-1">{comment.content[locale]}</p>
									</div>
								))}
								{mode === "posts" && (
									<QuestionFooter
										thread={thread}
										manager={manager}
										count={comments.length}
										t={translations}
										className="mt-auto pt-4"
									/>
								)}
							</article>
						);
					})}
				</div>
			)}
		</>
	);
}
