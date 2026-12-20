import { Link, useLocation, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { discussions } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import Container from "../ui/Container";
import { submitButton } from "../ui/FormField";
import ForumQuestionForm from "./ForumQuestionForm";
import ForumThreadCard from "./ForumThreadCard";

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
	const [editing, setEditing] = useState(false);
	const [posted, setPosted] = useState<string>();
	const ask = useRef<HTMLButtonElement>(null);
	const returnFocus = useRef(false);

	useEffect(() => {
		if (viewer && takeQuestionIntent(slug)) setEditing(true);
	}, [viewer, slug, takeQuestionIntent]);

	// On a direct load the router can try to scroll before tab data is restored.
	useEffect(() => {
		if (!target) return;
		const frame = requestAnimationFrame(() => focusThread(target));
		return () => cancelAnimationFrame(frame);
	}, [target]);

	useEffect(() => {
		if (editing || !returnFocus.current) return;
		returnFocus.current = false;
		if (posted) {
			document
				.getElementById("question-status")
				?.scrollIntoView({ block: "start" });
			document
				.getElementById(posted)
				?.querySelector("h3")
				?.focus({ preventScroll: true });
		} else ask.current?.focus();
	}, [editing, posted]);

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
						!editing && (
							<button
								ref={ask}
								type="button"
								className={action}
								onClick={() => {
									setPosted(undefined);
									setEditing(true);
								}}
							>
								{forum.question.ask}
							</button>
						)
					)}
				</div>
				{editing && viewer && (
					<ForumQuestionForm
						slug={slug}
						locale={locale}
						t={t}
						viewer={viewer}
						onClose={(id) => {
							returnFocus.current = true;
							setPosted(id);
							setEditing(false);
						}}
					/>
				)}
				<p
					role="status"
					id="question-status"
					className="scroll-mt-28 font-bold text-text not-empty:mt-5"
				>
					{posted && forum.question.success}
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
