import { useState } from "react";
import type { ForumReply } from "../../data/universities";
import { Icon } from "../ui/Icon";

type ForumThreadReplyProps = {
	reply: ForumReply;
};

function ForumThreadReply({ reply }: ForumThreadReplyProps) {
	const [expanded, setExpanded] = useState(false);
	const hasNested = reply.nestedReplies && reply.nestedReplies.length > 0;

	return (
		<li className="forum-reply">
			<div className="flex flex-col gap-1">
				<span className="font-sans text-sm leading-5 font-bold text-muted">
					{reply.author} · {reply.role}
				</span>
				<p className="font-sans text-base text-text">{reply.content.en}</p>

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
							? "Hide replies"
							: `${reply.nestedReplies?.length} more replies`}
					</button>
				)}

				{expanded && hasNested && (
					<ul>
						{reply.nestedReplies?.map((nested) => (
							<ForumThreadReply key={nested.id} reply={nested} />
						))}
					</ul>
				)}
			</div>
		</li>
	);
}

export default ForumThreadReply;
