import {
	Link,
	useLocation,
	useNavigate,
	useSearch,
} from "@tanstack/react-router";
import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { discussions } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import Container from "../ui/Container";
import { submitButton } from "../ui/FormField";
import ForumQuestionForm from "./ForumQuestionForm";
import ForumThreadCard from "./ForumThreadCard";
import { useQuestionManager } from "./QuestionManagement";

type ForumProps = {
	slug: string;
	uniName: string;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
};
const action = `${submitButton} inline-flex items-center justify-center text-center lg:w-auto lg:shrink-0`;

function SignIn({
	slug,
	locale,
	label,
}: Pick<ForumProps, "slug" | "locale"> & { label: string }) {
	const faculty = useSearch({
		from: "/{-$locale}/universities/$uni",
		select: (search) => search.faculty,
	});
	return (
		<Link
			to="/{-$locale}/login"
			params={{ locale: locale === "en" ? "en" : undefined }}
			state={{ forumIntent: { uni: slug, faculty } }}
			className={action}
		>
			{label}
		</Link>
	);
}

function focusThread(id: string) {
	const article = document.getElementById(id);
	article?.scrollIntoView({ block: "start" });
	article?.querySelector("h3")?.focus({ preventScroll: true });
}

export default function UniversityForum(props: ForumProps) {
	const { viewer } = useDemoSession();
	return <Forum key={`${props.slug}:${viewer?.username ?? ""}`} {...props} />;
}

function Forum({ slug, uniName, locale, t }: ForumProps) {
	const { accounts, viewer, ready, memoryOnly, takeQuestionIntent } =
		useDemoSession();
	const { forum } = t.universityDetail;
	const threads = useMemo(
		() => discussions(accounts).filter((thread) => thread.uni === slug),
		[accounts, slug],
	);
	const hash = useLocation({ select: (location) => location.hash });
	const target = threads.find((thread) => thread.id === hash)?.id;
	const navigate = useNavigate();
	const manager = useQuestionManager(threads, forum.question, (id) => {
		if (hash === id)
			void navigate({
				to: "/{-$locale}/universities/$uni",
				params: { locale: locale === "en" ? "en" : undefined, uni: slug },
				hash: "forum",
				search: true,
				replace: true,
				resetScroll: false,
				hashScrollIntoView: false,
			});
	});
	const { request, setMessage } = manager;
	const handled = useRef<string | undefined>(undefined);
	const openAfterLogin = useEffectEvent(() => request("create"));
	useEffect(() => {
		if (viewer && takeQuestionIntent(slug)) openAfterLogin();
	}, [viewer, slug, takeQuestionIntent]);

	// Resolve a direct link once per hash after restoring tab data. Deleting
	// the selected thread has its own announcement and focus destination.
	useEffect(() => {
		if (!ready || handled.current === hash) return;
		if (!target && hash.startsWith("question-")) {
			setMessage(forum.question.unavailable);
			document.getElementById("forum")?.scrollIntoView({ block: "start" });
		}
		if (!target) {
			handled.current = hash;
			return;
		}
		const frame = requestAnimationFrame(() => {
			handled.current = hash;
			focusThread(target);
		});
		return () => cancelAnimationFrame(frame);
	}, [ready, hash, target, forum.question.unavailable, setMessage]);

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
							className="font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[40px] lg:leading-[47px]"
						>
							{formatMessage(forum.heading, { university: uniName })}
						</h2>
						<p className="mt-3 font-sans text-base text-muted lg:text-lg">
							{forum.intro}
						</p>
					</div>
					{!viewer ? (
						<SignIn slug={slug} locale={locale} label={forum.signIn} />
					) : (
						manager.editor !== "create" && (
							<button
								ref={(node) => {
									manager.start.current = node;
								}}
								disabled={manager.pending}
								type="button"
								className={action}
								onClick={() => request("create")}
							>
								{forum.question.ask}
							</button>
						)
					)}
				</div>
				{manager.editor === "create" && viewer && (
					<ForumQuestionForm
						slug={slug}
						locale={locale}
						t={t}
						{...manager.form}
					/>
				)}
				{manager.dialog}
				<p
					role="status"
					id="question-status"
					className="scroll-mt-28 font-bold text-text not-empty:mt-5"
				>
					{manager.message}
				</p>
				{memoryOnly && (
					<p role="status" className="mt-4 text-danger">
						{t.profile.memory}
					</p>
				)}
				<div className="mt-8 flex flex-col gap-6 lg:mt-10">
					{ready &&
						(threads.length === 0 ? (
							<div className="rounded-campus border-[1.5px] border-sage bg-surface p-8 text-center">
								<h3 className="font-display text-2xl font-semibold text-text">
									{forum.empty.heading}
								</h3>
								<p className="mt-2 text-muted">{forum.empty.body}</p>
							</div>
						) : (
							threads.map((thread) => (
								<ForumThreadCard
									key={thread.id}
									thread={thread}
									manager={manager}
									locale={locale}
									t={t}
								/>
							))
						))}
				</div>
			</Container>
		</section>
	);
}
