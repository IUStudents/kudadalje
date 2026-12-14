import { useState } from "react";
import type { ForumReply } from "../../data/universities";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import { formatMessage } from "../../lib/quiz/format";
import { Icon } from "../ui/Icon";
import ForumAuthor from "./ForumAuthor";

type ForumThreadReplyProps = {
	uni: string;
	reply: ForumReply;
};

function ForumThreadReply({ reply, uni }: ForumThreadReplyProps) {
	const t = getTranslations(defaultLocale).profile;
	const [expanded, setExpanded] = useState(false);
	const hasNested = reply.nestedReplies && reply.nestedReplies.length > 0;

	return (
		<li className="forum-reply">
			<div className="flex flex-col gap-1">
				<span className="font-sans text-sm leading-5 font-bold text-muted">
					<ForumAuthor uni={uni} item={reply} />
				</span>
				<p className="font-sans text-base text-text">
					{reply.content[defaultLocale]}
				</p>

				{hasNested && (
					<button
						type="button"
						aria-expanded={expanded}
						onClick={() => setExpanded(!expanded)}
						className="mt-2 flex min-h-11 items-center gap-1 font-sans text-xs font-bold text-muted hover:underline"
					>
						<Icon
							name="arrow-right"
							width={12}
							height={12}
							className={expanded ? "-rotate-90" : "rotate-90"}
						/>
						{expanded
							? t.hide
							: formatMessage(t.more, {
									count: reply.nestedReplies?.length ?? 0,
								})}
					</button>
				)}

				{expanded && hasNested && (
					<ul>
						{reply.nestedReplies?.map((nested) => (
							<ForumThreadReply uni={uni} key={nested.id} reply={nested} />
						))}
					</ul>
				)}
			</div>
		</li>
	);
}

export default ForumThreadReply;
