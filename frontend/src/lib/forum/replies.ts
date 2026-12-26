import type { Reply } from "./api";

// The API assigns depth 0 to direct replies and rejects children beyond 5.
export const maxReplyDepth = 5;

export type ReplyNode = { reply: Reply; children: ReplyNode[] };

export function replyTree(replies: Reply[]) {
	const nodes = new Map<string, ReplyNode>();
	for (const reply of replies) nodes.set(reply.id, { reply, children: [] });

	// The API orders siblings by creation time and ID. Keep visible children
	// readable at the root if moderation has removed their parent.
	const roots: ReplyNode[] = [];
	for (const node of nodes.values()) {
		const { parentId, depth } = node.reply;
		const parent = parentId && nodes.get(parentId);
		if (parent && parent.reply.depth + 1 === depth) parent.children.push(node);
		else roots.push(node);
	}
	return roots;
}
