import { useState } from "react";
import type { ForumReply } from "../../data/universities";
import { Icon } from "../ui/Icon";

type ForumThreadReplyProps = {
	reply: ForumReply;
	depth?: number;
};

function ForumThreadReply({ reply, depth = 0 }: ForumThreadReplyProps) {
	const [expanded, setExpanded] = useState(false);
	const hasNested = reply.nestedReplies && reply.nestedReplies.length > 0;

	return (
		<div className="relative mt-4">
			{/* Connector Line */}
			{depth > 0 && (
				<div className="absolute -left-6 top-0 bottom-4 w-px bg-sage" />
			)}

			<div className="flex flex-col gap-1 pl-6">
				<span className="font-sans text-sm font-bold text-muted">
					{reply.author} · {reply.role}
				</span>
				<p className="font-sans text-base text-text">{reply.content.en}</p>

				{hasNested && (
					<button
						type="button"
						onClick={() => setExpanded(!expanded)}
						className="mt-2 flex items-center gap-1 font-sans text-xs font-bold text-muted hover:underline"
					>
						<Icon name="grid" width={12} height={12} />
						{expanded
							? "Hide replies"
							: `${reply.nestedReplies?.length} more replies`}
					</button>
				)}

				{expanded && hasNested && (
					<div className="ml-4 border-l border-sage pl-4">
						{reply.nestedReplies?.map((nested) => (
							<ForumThreadReply
								key={nested.id}
								reply={nested}
								depth={depth + 1}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export default ForumThreadReply;
