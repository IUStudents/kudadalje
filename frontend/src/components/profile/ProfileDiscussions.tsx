import { Link } from "@tanstack/react-router";
import { getUniversityBySlug } from "../../data/universities";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import { formatMessage } from "../../lib/quiz/format";

export default function ProfileDiscussions({
	mode,
}: {
	mode: "posts" | "replies";
}) {
	const {
		profile: t,
		universityDetail: { forum },
	} = getTranslations(defaultLocale);
	const posts = [
		{
			slug: "ius",
			...t.projects,
			comments: [
				{ author: "Adnan M.", text: t.projects.first },
				{ author: "Nina H.", text: t.projects.second },
			],
		},
		{ slug: "unsa", ...t.mentoring, comments: [] },
	];
	// The forum samples have no account IDs. Pair the demo answers with their original questions.
	const replies =
		getUniversityBySlug("unsa")?.forumThreads.flatMap((thread) => {
			const answer = { "thread-1": t.campusReply, "thread-2": t.semesterReply }[
				thread.id
			];
			return answer
				? [
						{
							slug: "unsa",
							title: thread.title[defaultLocale],
							body: "",
							author: thread.author,
							comments: [{ author: t.yourReply, text: answer }],
						},
					]
				: [];
		}) ?? [];

	return (
		<div className="grid gap-4 lg:gap-5">
			{(mode === "posts" ? posts : replies).map((item) => {
				const university = getUniversityBySlug(item.slug);
				if (!university) return null;
				const count = item.comments.length;
				return (
					<article
						key={item.title}
						className="rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:px-7 lg:py-5"
					>
						<div className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-muted">
							<Link
								to="/universities/$uni"
								params={{ uni: item.slug }}
								className="-my-2 inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
							>
								{formatMessage(forum.heading, {
									university: university.name[defaultLocale],
								})}
							</Link>
							{"author" in item && <span>· {item.author}</span>}
						</div>
						<h2 className="mt-2 font-display text-[23px] font-semibold leading-tight lg:text-[28px]">
							{item.title}
						</h2>
						{item.body && (
							<p className="mt-2 max-w-[80ch] leading-relaxed">{item.body}</p>
						)}
						{mode === "posts" && (
							<p className="mt-3 text-sm font-bold text-muted">
								{count === 0
									? forum.noReplies
									: count === 1
										? t.oneReply
										: formatMessage(forum.replies, { count })}
							</p>
						)}
						{count > 0 && (
							<ul className="mt-4 border-t border-sage">
								{item.comments.map((comment) => (
									<li key={comment.author} className="forum-reply">
										<p className="text-sm font-bold text-muted">
											{comment.author}
										</p>
										<p className="mt-1">{comment.text}</p>
									</li>
								))}
							</ul>
						)}
					</article>
				);
			})}
		</div>
	);
}
