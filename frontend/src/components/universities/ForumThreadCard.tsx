import { type Discussion, questionText } from "../../lib/activity";
import type { Locale, Translations } from "../../lib/locale";
import ForumAuthor from "./ForumAuthor";
import ForumQuestionForm from "./ForumQuestionForm";
import ForumThreadReply from "./ForumThreadReply";
import {
	QuestionDate,
	QuestionFooter,
	type QuestionManager,
} from "./QuestionManagement";

export default function ForumThreadCard({
	thread,
	locale,
	t,
	manager,
}: {
	thread: Discussion;
	manager: QuestionManager;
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
					<QuestionDate
						date={thread.date}
						updatedAt={thread.updatedAt}
						locale={locale}
						copy={manager.copy}
					/>
				)}
			</div>
			{manager.editing?.id === thread.id ? (
				<ForumQuestionForm
					slug={thread.uni}
					locale={locale}
					t={t}
					question={manager.editing}
					{...manager.form}
				/>
			) : (
				<>
					<h3
						tabIndex={-1}
						className="mt-2 scroll-mt-28 focus-visible:outline-2 focus-visible:outline-offset-2 font-display text-[23px] font-semibold leading-[28px] text-text lg:text-[28px] lg:leading-[34px]"
					>
						{title}
					</h3>
					{content && (
						<p className="mt-3 whitespace-pre-wrap text-text">{content}</p>
					)}
				</>
			)}
			<QuestionFooter
				thread={thread}
				manager={manager}
				count={thread.replies.length}
				t={t}
				className="mt-3 font-sans"
			/>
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
