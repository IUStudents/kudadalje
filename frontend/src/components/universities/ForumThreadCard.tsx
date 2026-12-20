import {
	type Discussion,
	discussionDate,
	questionText,
} from "../../lib/activity";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import ForumAuthor from "./ForumAuthor";
import ForumThreadReply from "./ForumThreadReply";

export default function ForumThreadCard({
	thread,
	locale,
	t: { profile, universityDetail: detailCopy },
}: {
	thread: Discussion;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
}) {
	const { title, content } = questionText(thread, locale);
	return (
		<article
			id={thread.id}
			className="scroll-mt-28 wrap-anywhere rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-7"
		>
			<div className="flex flex-wrap items-center justify-between gap-x-3 text-sm font-bold text-muted">
				<ForumAuthor uni={thread.uni} item={thread} />
				{thread.date && (
					<time className="font-normal" dateTime={thread.date}>
						{discussionDate(thread.date, locale)}
					</time>
				)}
			</div>
			<h3
				tabIndex={-1}
				className="mt-2 focus-visible:outline-2 focus-visible:outline-offset-2 font-display text-[23px] font-semibold leading-[28px] text-text lg:text-[28px] lg:leading-[34px]"
			>
				{title}
			</h3>
			{content && (
				<p className="mt-3 whitespace-pre-wrap text-text">{content}</p>
			)}
			<span className="mt-3 inline-block font-sans text-sm font-bold text-muted">
				{thread.replies.length > 0
					? thread.replies.length === 1
						? profile.oneReply
						: formatMessage(detailCopy.forum.replies, {
								count: thread.replies.length,
							})
					: detailCopy.forum.noReplies}
			</span>

			{thread.replies.length > 0 && (
				<ul className="mt-4 border-t border-sage">
					{thread.replies.map((reply) => (
						<ForumThreadReply uni={thread.uni} key={reply.id} reply={reply} />
					))}
				</ul>
			)}
		</article>
	);
}
