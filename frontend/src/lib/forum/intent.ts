import { isBookmarkSlug } from "../bookmarkTarget";
import type { Locale } from "../locale";

export const isForumId = (value: unknown): value is string =>
	typeof value === "string" &&
	/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);
type ForumIntent = {
	uni: string;
	faculty?: string;
	question?: string;
	parentId?: string;
	vote?: boolean;
};
declare module "@tanstack/react-router" {
	interface HistoryState {
		forumIntent?: ForumIntent;
		openComposer?: string;
	}
}

export function resolveForumIntent(
	intent: ForumIntent | undefined,
	locale: Locale,
) {
	if (!intent || (intent.question !== undefined && !isForumId(intent.question)))
		return;
	if (
		intent.parentId !== undefined &&
		(!intent.question || !isForumId(intent.parentId))
	)
		return;
	if (!isBookmarkSlug(intent.uni)) return;
	const faculty =
		intent.faculty !== undefined && isBookmarkSlug(intent.faculty)
			? intent.faculty
			: undefined;
	return {
		to: "/{-$locale}/universities/$uni" as const,
		params: {
			uni: intent.uni,
			locale: locale === "en" ? "en" : undefined,
		},
		search: intent.question
			? { faculty, question: intent.question }
			: { faculty },
		hash: intent.parentId
			? `reply-${intent.parentId}`
			: (intent.question ?? "forum"),
	};
}
