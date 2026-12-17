import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { localizeHref } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import { getActivity } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import { getTranslations, type Translations } from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format";
import { card } from "../ui/FormField";
import ForumAuthor from "../universities/ForumAuthor";
import EmptyState from "./EmptyState";

const localeRoute = getRouteApi("/{-$locale}");

export default function ProfileDiscussions({
	mode,
}: {
	mode: "posts" | "replies";
}) {
	const { locale } = localeRoute.useRouteContext();
	const [translations, setTranslations] = useState<
		Translations<"profile" | "universityDetail"> | undefined
	>();
	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "universityDetail"]).then(
			(result) => {
				if (active) setTranslations(result);
			},
		);
		return () => {
			active = false;
		};
	}, [locale]);

	const { viewer, accounts } = useDemoSession();
	if (!viewer || !translations) return null;
	const {
		profile: t,
		universityDetail: { forum },
	} = translations;
	const { posts, replies } = getActivity(viewer.username, accounts);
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
	if (!items.length)
		return mode === "posts" ? (
			<EmptyState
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
		);
	return (
		<div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
			{items.map(({ thread, comments, date, key }) => {
				const university = getUniversityBySlug(thread.uni);
				if (!university) return null;
				return (
					<article
						key={thread.uni + key}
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
							{date && (
								<time dateTime={date}>
									{new Date(date).toLocaleDateString(locale, {
										dateStyle: "medium",
										timeZone: "UTC",
									})}
								</time>
							)}
						</div>
						{mode === "replies" && (
							<div className="text-sm">
								<ForumAuthor uni={thread.uni} item={thread} />
							</div>
						)}
						<h2 className="mb-4 font-display text-[25px] font-semibold leading-tight lg:text-[28px]">
							{thread.title[locale]}
						</h2>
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
							<p className="mt-auto pt-4 text-sm font-bold text-muted">
								{comments.length === 0
									? forum.noReplies
									: comments.length === 1
										? t.oneReply
										: formatMessage(forum.replies, { count: comments.length })}
							</p>
						)}
					</article>
				);
			})}
		</div>
	);
}
