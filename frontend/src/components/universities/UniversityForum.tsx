import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
	Link,
	useHydrated,
	useLocation,
	useNavigate,
	useSearch,
} from "@tanstack/react-router";
import { useEffect, useEffectEvent, useRef } from "react";
import { ApiError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { buildLoginRedirect } from "../../lib/authRedirect";
import { feedOptions, questionOptions } from "../../lib/forum/api";
import { isForumId } from "../../lib/forum/intent";
import type { Locale } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { outline } from "../ui/ConfirmationDialog";
import Container from "../ui/Container";
import { submitButton } from "../ui/FormField";
import type { ForumCopy } from "./ForumAuthor";
import ForumQuestionForm from "./ForumQuestionForm";
import ForumThreadCard from "./ForumThreadCard";
import { useQuestionManager } from "./QuestionManagement";

type Props = { slug: string; uniName: string; locale: Locale; t: ForumCopy };
const action = `${submitButton} inline-flex items-center justify-center text-center lg:w-auto lg:shrink-0`;

export default function UniversityForum(props: Props) {
	const { user } = useAuth();
	return <Forum key={`${props.slug}:${user?.id ?? ""}`} {...props} />;
}

function Forum({ slug, uniName, locale, t }: Props) {
	const { user, status, verified, refreshSession } = useAuth();
	const hydrated = useHydrated();
	const { forum } = t.universityDetail;
	const { faculty, question } = useSearch({
		from: "/{-$locale}/universities/$uni",
	});
	const { pathname, hash, state, searchStr } = useLocation();
	const signInRedirect = buildLoginRedirect(
		{ pathname, searchStr, hash },
		{ search: { faculty }, hash: "forum" },
	);
	const navigate = useNavigate();
	const guest = status === "guest" && verified;
	const feed = useInfiniteQuery({
		...feedOptions(slug, user?.id),
		enabled: hydrated && status !== "loading",
	});
	const byId = new Map(
		feed.data?.pages.flatMap((p) => p.items).map((q) => [q.id, q]),
	);
	const reply = hash.startsWith("reply-") ? hash.slice(6) : undefined;
	const id = isForumId(hash) ? hash : question;
	const individual = useQuery({
		...questionOptions(id ?? "", user?.id),
		enabled: !!id && feed.isSuccess && !byId.has(id),
	});
	const extra = individual.data;
	const threads = [...byId.values()];
	if (
		id &&
		!byId.has(id) &&
		extra?.id === id &&
		extra.universitySlug === slug &&
		!individual.isError &&
		(!extra.deletedAt || extra.replyCount)
	)
		threads.unshift(extra);
	const target = threads.find((q) => q.id === id);
	const manager = useQuestionManager(threads, forum.question, (deleted) => {
		if (deleted === id)
			void navigate({
				to: "/{-$locale}/universities/$uni",
				params: { uni: slug, locale: locale === "en" ? "en" : undefined },
				search: { faculty },
				hash: "forum",
				replace: true,
				resetScroll: false,
				hashScrollIntoView: false,
			});
	});
	const { setMessage } = manager;
	const handled = useRef("");
	const invalid =
		hash.startsWith("question-") ||
		(!question && new URLSearchParams(searchStr).has("question")) ||
		(reply !== undefined && (!isForumId(reply) || !question));
	const lookupError =
		!!id &&
		!target &&
		individual.isError &&
		!(individual.error instanceof ApiError && individual.error.status === 404);
	const missing =
		!!id &&
		!target &&
		!lookupError &&
		!individual.isPending &&
		!individual.isFetching;
	const targetId = target?.id;
	useEffect(() => {
		if (!feed.isSuccess || !hydrated) return;
		const key = `${hash}/${question ?? ""}`;
		if (handled.current === key) return;
		if (invalid || missing) {
			setMessage(forum.question.unavailable);
			document.getElementById("forum")?.scrollIntoView({ block: "start" });
		} else if (targetId) {
			if (!reply) {
				const article = document.getElementById(targetId);
				article?.scrollIntoView({ block: "start" });
				article?.querySelector("h3")?.focus({ preventScroll: true });
			}
		} else if (id) return;
		handled.current = key;
	}, [
		feed.isSuccess,
		hydrated,
		invalid,
		missing,
		hash,
		question,
		forum.question.unavailable,
		setMessage,
		id,
		targetId,
		reply,
	]);
	const open = useEffectEvent((value: string, parentId?: string) =>
		manager.request(value === "forum" ? "create" : { reply: value, parentId }),
	);
	const consumed = useRef(false);
	useEffect(() => {
		const intent = state.openComposer;
		if (!intent || !manager.canWrite || !feed.isSuccess || consumed.current)
			return;
		if (intent !== "forum" && !targetId && !missing) return;
		consumed.current = true;
		if (intent === "forum") open(intent);
		else if (
			targetId &&
			!target?.lockedAt &&
			!target?.deletedAt &&
			intent === hash &&
			!invalid
		)
			open(targetId, reply);
		else setMessage(forum.question.unavailable);
		void navigate({
			to: "/{-$locale}/universities/$uni",
			params: { uni: slug, locale: locale === "en" ? "en" : undefined },
			search: true,
			hash: true,
			state: {},
			replace: true,
			resetScroll: false,
			hashScrollIntoView: false,
		});
	}, [
		state.openComposer,
		hash,
		invalid,
		reply,
		manager.canWrite,
		feed.isSuccess,
		targetId,
		missing,
		target?.lockedAt,
		target?.deletedAt,
		forum.question.unavailable,
		setMessage,
		navigate,
		slug,
		locale,
	]);
	const unavailable =
		feed.error instanceof ApiError && feed.error.status === 404;
	return (
		<section
			id="forum"
			aria-labelledby="forum-heading"
			className="scroll-mt-24 mt-16 grow bg-forum-bg py-12 lg:py-16"
		>
			<Container>
				<div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
					<div>
						<h2
							id="forum-heading"
							tabIndex={-1}
							className="font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[40px] lg:leading-[47px]"
						>
							{formatMessage(forum.heading, { university: uniName })}
						</h2>
						<p className="mt-3 font-sans text-base text-muted lg:text-lg">
							{forum.intro}
						</p>
					</div>
					{!unavailable &&
						(!hydrated || guest ? (
							<Link
								to="/{-$locale}/login"
								params={{ locale: locale === "en" ? "en" : undefined }}
								search={signInRedirect ? { redirect: signInRedirect } : {}}
								state={{ forumIntent: { uni: slug, faculty } }}
								className={action}
							>
								{forum.signIn}
							</Link>
						) : status === "error" ? (
							<button
								type="button"
								className={outline}
								onClick={() => void refreshSession()}
							>
								{forum.retry}
							</button>
						) : (
							manager.account &&
							feed.data &&
							manager.editor !== "create" && (
								<button
									type="button"
									disabled={manager.pending}
									className={action}
									ref={(node) => {
										manager.start.current = node;
									}}
									onClick={() => manager.request("create")}
								>
									{forum.question.ask}
								</button>
							)
						))}
				</div>
				{manager.editor === "create" && (
					<ForumQuestionForm
						slug={slug}
						locale={locale}
						t={t}
						{...manager.form}
					/>
				)}
				{manager.dialog}
				<p
					id="question-status"
					role="status"
					className="scroll-mt-28 font-bold text-text not-empty:mt-5"
				>
					{manager.message}
				</p>
				<div className="mt-8 flex flex-col gap-6 lg:mt-10">
					{unavailable ? (
						<p role="status">{forum.unavailable}</p>
					) : (
						<>
							{feed.isPending && (
								<div
									role="status"
									className="rounded-campus bg-surface p-8 motion-safe:animate-pulse"
								>
									{forum.loading}
								</div>
							)}
							{lookupError && (
								<div role="alert">
									{forum.loadError}{" "}
									<button
										className={outline}
										type="button"
										onClick={() => void individual.refetch()}
									>
										{forum.retry}
									</button>
								</div>
							)}{" "}
							{feed.isError && (
								<div role="alert">
									{forum.loadError}{" "}
									<button
										className={outline}
										type="button"
										onClick={() =>
											void (feed.isFetchNextPageError
												? feed.fetchNextPage()
												: feed.refetch())
										}
									>
										{forum.retry}
									</button>
								</div>
							)}
							{feed.isSuccess && !threads.length && (
								<div className="rounded-campus border-[1.5px] border-sage bg-surface p-8 text-center">
									<h3 className="font-display text-2xl font-semibold">
										{forum.empty.heading}
									</h3>
									<p className="mt-2 text-muted">{forum.empty.body}</p>
								</div>
							)}
							{threads.map((thread) => (
								<ForumThreadCard
									key={thread.id}
									thread={thread}
									guest={guest}
									manager={manager}
									locale={locale}
									t={t}
									targetReply={
										thread.id === targetId && isForumId(reply)
											? reply
											: undefined
									}
								/>
							))}
							{feed.hasNextPage && !feed.isFetchNextPageError && (
								<button
									type="button"
									className={`${outline} self-center`}
									disabled={feed.isFetching}
									onClick={() => void feed.fetchNextPage()}
								>
									{feed.isFetchingNextPage ? forum.loading : forum.more}
								</button>
							)}
						</>
					)}
				</div>
			</Container>
		</section>
	);
}
