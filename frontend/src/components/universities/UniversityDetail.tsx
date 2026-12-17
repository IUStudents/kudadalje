import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { programLink } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import BaseLayout from "../../layouts/BaseLayout";
import { discussions } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import type { Locale, Translations } from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import BookmarkButton from "./BookmarkButton";
import ForumAuthor from "./ForumAuthor";
import ForumThreadReply from "./ForumThreadReply";

type UniversityDetailProps = {
	uni: string;
	facultyId?: string;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
};

export default function UniversityDetail({
	uni: slug,
	facultyId,
	locale,
	t: { profile, universityDetail: detailCopy },
}: UniversityDetailProps) {
	const university = getUniversityBySlug(slug);
	const { accounts, viewer, ready } = useDemoSession();
	const threads = discussions(accounts).filter((t) => t.uni === slug);
	const navigate = useNavigate();
	function setActiveFacultyId(faculty: string) {
		void navigate({
			to: "/{-$locale}/universities/$uni",
			params: { locale: locale === "en" ? "en" : undefined, uni: slug },
			search: { faculty },
			resetScroll: false,
			replace: true,
		});
	}
	const heading = useRouteHeadingFocus();
	const hash = useLocation({ select: (location) => location.hash });
	const programAnchor = hash.startsWith("program-") ? hash : undefined;
	useEffect(() => {
		if (programAnchor) {
			// The router handles scrolling. Resume keyboard navigation on the same card.
			document
				.getElementById(programAnchor)
				?.querySelector("a")
				?.focus({ preventScroll: true });
		}
	}, [programAnchor]);

	if (!university) {
		return (
			<BaseLayout>
				<Header locale={locale} />
				<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
					<Container>
						<h1
							ref={heading}
							tabIndex={-1}
							className="font-display text-[40px] font-semibold leading-[47px] text-text lg:text-[64px] lg:leading-[75px]"
						>
							{detailCopy.notFound.heading}
						</h1>
						<p className="mt-4 text-lg text-muted">
							{detailCopy.notFound.body}
						</p>
						<div className="mt-8">
							<Link
								to="/{-$locale}/universities"
								className="inline-flex min-h-11 items-center gap-2 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline"
							>
								<Icon
									name="arrow-right"
									width={18}
									height={18}
									className="rotate-180"
								/>
								{detailCopy.notFound.backLink}
							</Link>
						</div>
					</Container>
				</main>
				<Footer locale={locale} />
			</BaseLayout>
		);
	}

	const activeFaculty = university.faculties.find((f) => f.id === facultyId) ||
		university.faculties[0] || {
			id: "",
			tabLabel: { en: "", bs: "" },
			name: { en: "", bs: "" },
			programs: [],
		};

	const uniName = university.name[locale] || university.name.en;
	const uniFullName = university.fullName[locale] || university.fullName.en;
	const uniLocation = university.location[locale] || university.location.en;
	const uniAccreditation =
		university.accreditation[locale] || university.accreditation.en;
	const typeLabel =
		university.type === "public"
			? detailCopy.institutionType.public
			: detailCopy.institutionType.private;

	const programCountText =
		activeFaculty.programs.length === 1
			? detailCopy.programCountOne.replace("{count}", "1")
			: detailCopy.programCountMany.replace(
					"{count}",
					String(activeFaculty.programs.length),
				);

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="flex min-h-dvh flex-col pt-[80px] lg:pt-[96px]">
				<Container>
					{/* Back link */}
					<div className="pt-6">
						<Link
							to="/{-$locale}/universities"
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf px-3 font-sans text-base font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							<span aria-hidden="true">‹</span> {detailCopy.backToUniversities}
						</Link>
					</div>

					{/* University Name */}
					<div className="flex items-center justify-between gap-3">
						<h1
							ref={programAnchor ? undefined : heading}
							tabIndex={-1}
							className="mt-4 font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[48px] lg:leading-[56px]"
						>
							{uniFullName}
						</h1>
						<BookmarkButton labels={profile} id={slug} name={uniFullName} />
					</div>

					{/* Campus photo & facts layout */}
					<div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[1fr_436px] lg:gap-8">
						{/* Campus photo placeholder */}
						<div className="flex h-[170px] flex-col items-center justify-center gap-2 rounded-campus bg-campus-photo text-campus-caption lg:h-[264px]">
							<svg
								aria-hidden="true"
								width="40"
								height="40"
								viewBox="0 0 40 40"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<rect x="4" y="6" width="32" height="28" rx="4" />
								<circle cx="14" cy="15" r="3" />
								<path d="m5 30 9-9 6 5 7-10 8 10" />
							</svg>
							<span className="text-sm font-medium">
								{detailCopy.campusPhoto}
							</span>
						</div>

						{/* University facts */}
						<div className="flex flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-6">
							<span className="inline-flex min-h-7 min-w-[115px] items-center justify-center self-start rounded-[4px_12px] bg-campus-public px-3 text-sm font-bold text-campus-ink data-[type=private]:bg-campus-private">
								{typeLabel}
							</span>
							<div className="mt-5">
								<dt className="text-sm font-medium text-muted">
									{detailCopy.location}
								</dt>
								<dd className="mt-1 text-lg font-normal text-text">
									{uniLocation}
								</dd>
							</div>
							<div className="my-4 h-[1px] w-full bg-sage lg:my-5" />
							<div>
								<dt className="text-sm font-medium text-muted">
									{detailCopy.accreditation}
								</dt>
								<dd className="mt-1 text-lg font-normal text-text">
									{uniAccreditation}
								</dd>
							</div>
						</div>
					</div>

					{/* Faculties and programs heading */}
					<h2
						id="faculty"
						className="scroll-mt-24 mt-12 font-display text-[28px] font-semibold leading-[34px] text-text lg:mt-16 lg:text-[36px] lg:leading-[42px]"
					>
						{detailCopy.programsHeading}
					</h2>

					{/* Faculty tabs and programs */}
					<div className="mt-6">
						{/* Faculty picker (Mobile: dropdown, Desktop: tabs) */}
						<div className="relative lg:hidden">
							<select
								aria-label={detailCopy.programsHeading}
								value={activeFaculty.id}
								onChange={(e) => setActiveFacultyId(e.target.value)}
								className="h-11 w-full appearance-none rounded-leaf border-2 border-sage bg-surface px-4 pr-10 font-sans text-sm font-bold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
							>
								{university.faculties.map((faculty) => (
									<option key={faculty.id} value={faculty.id}>
										{faculty.tabLabel[locale] || faculty.tabLabel.en}
									</option>
								))}
							</select>
							<span
								aria-hidden="true"
								className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-2.5 border-r-2 border-b-2 border-text rotate-45"
							/>
						</div>
						<div
							role="tablist"
							aria-label={detailCopy.programsHeading}
							className="hidden min-h-11 w-full gap-2 overflow-x-auto pb-2 lg:flex lg:gap-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
						>
							{university.faculties.map((faculty) => {
								const isSelected = faculty.id === activeFaculty.id;
								const tabLabel =
									faculty.tabLabel[locale] || faculty.tabLabel.en;
								return (
									<button
										type="button"
										key={faculty.id}
										role="tab"
										aria-selected={isSelected}
										aria-controls={`panel-${faculty.id}`}
										id={`tab-${faculty.id}`}
										tabIndex={isSelected ? 0 : -1}
										onClick={() => setActiveFacultyId(faculty.id)}
										onKeyDown={(e) => {
											const index = university.faculties.findIndex(
												(f) => f.id === faculty.id,
											);
											let nextIndex = index;
											if (e.key === "ArrowRight") {
												nextIndex = (index + 1) % university.faculties.length;
											} else if (e.key === "ArrowLeft") {
												nextIndex =
													(index - 1 + university.faculties.length) %
													university.faculties.length;
											} else if (e.key === "Home") {
												nextIndex = 0;
											} else if (e.key === "End") {
												nextIndex = university.faculties.length - 1;
											} else {
												return;
											}
											e.preventDefault();
											const nextFaculty = university.faculties[nextIndex];
											if (!nextFaculty) return;
											setActiveFacultyId(nextFaculty.id);
											document.getElementById(`tab-${nextFaculty.id}`)?.focus();
										}}
										className={`inline-flex min-h-11 shrink-0 grow basis-0 items-center justify-center rounded-[6px_18px] px-2 font-sans text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text sm:text-sm lg:text-base lg:px-4 ${
											isSelected
												? "bg-btn-primary-bg text-btn-primary-text border-2 border-btn-primary-border"
												: "bg-surface text-muted border-[1.5px] border-sage hover:text-text"
										}`}
									>
										{tabLabel}
									</button>
								);
							})}
						</div>

						{/* Selected faculty header & count */}
						<div
							role="tabpanel"
							id={`panel-${activeFaculty.id}`}
							aria-labelledby={`tab-${activeFaculty.id}`}
							className="mt-6 flex flex-wrap items-center gap-3 [&>span]:ml-auto"
						>
							<h3 className="font-display text-[23px] font-semibold leading-tight text-text lg:text-[28px]">
								{activeFaculty.name[locale] || activeFaculty.name.en}
							</h3>
							<BookmarkButton
								labels={profile}
								id={`${slug}/${activeFaculty.id}`}
								name={activeFaculty.name[locale]}
							/>
							<span className="font-sans text-sm text-muted lg:text-base">
								{programCountText}
							</span>
						</div>

						{/* Program grid */}
						<div className="mt-4 grid auto-rows-fr grid-cols-2 gap-3 lg:mt-6 lg:grid-cols-3">
							{activeFaculty.programs.map((program) => {
								const programName = program.name[locale] || program.name.en;
								return (
									<div
										key={program.id}
										id={`program-${program.id}`}
										className="relative flex min-h-[76px] scroll-mt-28 flex-col items-start justify-between gap-1 rounded-campus border-[1.5px] border-sage bg-surface p-3 text-text sm:flex-row sm:items-center"
									>
										<Link
											{...programLink(
												locale,
												slug,
												activeFaculty.id,
												program.slug,
											)}
											className="flex min-h-11 min-w-0 items-center text-sm font-medium wrap-anywhere after:absolute after:inset-0 after:rounded-campus hover:underline focus-visible:outline-none focus-visible:after:outline-2 lg:text-base"
										>
											{programName}
										</Link>
										<BookmarkButton
											labels={profile}
											id={`${slug}/${activeFaculty.id}/${program.id}`}
											name={programName}
										/>
									</div>
								);
							})}
						</div>
					</div>
				</Container>
				{/* University forum section */}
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
									<p className="mt-2 text-muted">
										{detailCopy.forum.empty.body}
									</p>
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
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
