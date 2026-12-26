import {
	useMutation,
	useMutationState,
	useQueryClient,
} from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { ApiError, UnauthenticatedError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { buildLoginRedirect } from "../../lib/authRedirect";
import {
	applyVote,
	type Question,
	type Reply,
	refreshForum,
	type Vote,
	writeVote,
} from "../../lib/forum/api";
import type { Locale } from "../../lib/locale";
import type { ForumCopy } from "./ForumAuthor";

type Props = {
	thread: Question;
	reply?: Reply;
	guest: boolean;
	faculty?: string;
	locale: Locale;
	copy: ForumCopy["universityDetail"]["forum"]["vote"];
};

const arrowClass =
	"inline-flex size-11 shrink-0 items-center justify-center rounded-leaf focus-visible:outline-2 enabled:hover:bg-alt disabled:opacity-60 aria-pressed:bg-btn-primary-bg aria-pressed:text-btn-primary-text aria-pressed:enabled:hover:bg-btn-primary-bg";

export default function ForumVote({
	thread,
	reply,
	guest,
	faculty,
	locale,
	copy,
}: Props) {
	const { user, verified, expireSession } = useAuth();
	const location = useLocation({
		select: ({ pathname, searchStr, hash }) => ({ pathname, searchStr, hash }),
	});
	const client = useQueryClient();
	const item = reply ?? thread;
	const target = {
		slug: thread.universitySlug,
		questionId: thread.id,
		replyId: reply?.id,
	};
	const own = !!user && user.id === item.author.id;
	const closed = !!thread.lockedAt || !!thread.deletedAt;
	const reason = closed ? copy.closed : own ? copy.own : undefined;
	const mutationKey = ["forum-vote", user?.id, thread.id, reply?.id];
	const mutation = useMutation({
		mutationKey,
		retry: false,
		mutationFn: (value: Vote | null) => writeVote(target, value),
		onSuccess: (result) => {
			if (user) applyVote(client, user.id, target, result);
		},
		onError: (error) => {
			if (
				user &&
				error instanceof ApiError &&
				[403, 404, 409].includes(error.status)
			)
				refreshForum(client, thread.universitySlug, thread.id, user.id);
		},
	});
	// The pending value also follows a reply that is collapsed and reopened.
	const pending = useMutationState({
		filters: { mutationKey, status: "pending", exact: true },
		select: (entry) => entry.state.variables as Vote | null,
	});
	const busy = pending.length > 0;
	const selection = busy ? pending[0] : item.viewerVote;
	const score = item.score + (selection ?? 0) - (item.viewerVote ?? 0);
	const error = mutation.error;
	const unavailable =
		error instanceof ApiError && [403, 404, 409].includes(error.status);
	function arrow(value: Vote) {
		const up = value === 1;
		const active = selection === value;
		const icon = (
			<svg
				aria-hidden="true"
				width="20"
				height="20"
				viewBox="0 0 24 24"
				className={up ? undefined : "rotate-180"}
				stroke="currentColor"
				strokeLinejoin="round"
				strokeWidth="2"
				fill={active ? "currentColor" : "none"}
			>
				<path d="M12 3 2.5 13H8v8h8v-8h5.5Z" />
			</svg>
		);
		if (guest && !closed) {
			const redirect = buildLoginRedirect(location, {
				search: { faculty, question: thread.id },
				hash: reply ? `reply-${reply.id}` : thread.id,
			});
			return (
				<Link
					className={`${arrowClass} hover:bg-alt`}
					to="/{-$locale}/login"
					params={{ locale: locale === "en" ? "en" : undefined }}
					search={redirect ? { redirect } : {}}
					state={{
						forumIntent: {
							uni: thread.universitySlug,
							question: thread.id,
							parentId: reply?.id,
							faculty,
							vote: true,
						},
					}}
					aria-label={up ? copy.signInUp : copy.signInDown}
				>
					{icon}
				</Link>
			);
		}
		return (
			<button
				type="button"
				className={arrowClass}
				title={reason}
				aria-label={up ? copy.up : copy.down}
				aria-pressed={active}
				disabled={!!reason || !user || !verified}
				aria-disabled={busy}
				onClick={() => {
					if (busy || client.isMutating({ mutationKey, exact: true })) return;
					mutation.mutate(active ? null : value, {
						onError: (err) => {
							if (err instanceof UnauthenticatedError) expireSession();
						},
					});
				}}
			>
				{icon}
			</button>
		);
	}
	return (
		<>
			<fieldset
				aria-label={reply ? copy.replyGroup : copy.group}
				aria-busy={busy}
				className="inline-flex items-center rounded-leaf border border-sage text-sm font-bold text-muted"
			>
				{reason && <span className="sr-only">{reason}</span>}
				{arrow(1)}
				<span
					role="status"
					aria-atomic="true"
					className="min-w-5 text-center tabular-nums text-text"
				>
					<span className="sr-only">{copy.score} </span>
					{score}
				</span>
				{arrow(-1)}
			</fieldset>
			{error && !busy && (
				<span role="alert" className="max-w-52 text-sm text-danger">
					{unavailable ? copy.unavailable : copy.failed}
				</span>
			)}
		</>
	);
}
