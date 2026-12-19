import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { discussions } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import Container from "../ui/Container";
import ForumAuthor from "./ForumAuthor";
import ForumThreadReply from "./ForumThreadReply";

export default function UniversityForum({
	slug,
	uniName,
	locale,
	t: { profile, universityDetail: detailCopy },
}: {
	slug: string;
	uniName: string;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
}) {
	const { accounts, viewer, ready } = useDemoSession();
	const threads = useMemo(
		() => discussions(accounts).filter((thread) => thread.uni === slug),
		[accounts, slug],
	);
	return (
		<div
			id="forum"
			className="scroll-mt-24 mt-16 grow bg-forum-bg py-12 lg:py-16"
		>
			<Container>
				<div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
					<div>
						<h2 className="font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[40px] lg:leading-[47px]">
							{formatMessage(detailCopy.forum.heading, {
								university: uniName,
							})}
						</h2>
						<p className="mt-3 font-sans text-base text-muted lg:text-lg">
							{detailCopy.forum.intro}
						</p>
					</div>
					{!viewer && (
						<Link
							to="/{-$locale}/login"
							className="inline-flex min-h-11 items-center justify-center rounded-[6px_18px] bg-btn-primary-bg px-5 font-sans text-base font-bold text-btn-primary-text border-2 border-btn-primary-border shadow-sm transition-transform hover:scale-101 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text self-start lg:self-auto"
						>
							{detailCopy.forum.signIn}
						</Link>
					)}
				</div>

				{/* Threads */}
				<div className="mt-8 flex flex-col gap-6 lg:mt-10">
					{!ready ? null : threads.length === 0 ? (
						<div className="rounded-campus border-[1.5px] border-sage bg-surface p-8 text-center">
							<h3 className="font-display text-2xl font-semibold text-text">
								{detailCopy.forum.empty.heading}
							</h3>
							<p className="mt-2 text-muted">{detailCopy.forum.empty.body}</p>
						</div>
					) : (
						threads.map((thread) => (
							<article
								key={thread.id}
								id={thread.id}
								style={{ scrollMarginTop: "6rem" }}
								className="rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-7"
							>
								<span className="font-sans text-sm font-bold text-muted">
									<ForumAuthor uni={slug} item={thread} />
								</span>
								<h3 className="mt-2 font-display text-[23px] font-semibold leading-[28px] text-text lg:text-[28px] lg:leading-[34px]">
									{thread.title[locale] || thread.title.en}
								</h3>
								<span className="mt-3 inline-block font-sans text-sm font-bold text-muted">
									{thread.replies.length > 0
										? thread.replies.length === 1
											? profile.oneReply
											: formatMessage(detailCopy.forum.replies, {
													count: thread.replies.length,
												})
										: detailCopy.forum.noReplies}
								</span>

								{thread.replies.length > 0 && (
									<ul className="mt-4 border-t border-sage">
										{thread.replies.map((reply) => (
											<ForumThreadReply
												uni={slug}
												key={reply.id}
												reply={reply}
											/>
										))}
									</ul>
								)}
							</article>
						))
					)}
				</div>
			</Container>
		</div>
	);
}
