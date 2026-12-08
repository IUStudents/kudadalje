import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { getUniversityBySlug } from "../../data/universities";
import BaseLayout from "../../layouts/BaseLayout";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import ForumThreadReply from "./ForumThreadReply";

type UniversityDetailProps = {
	uni: string;
};

export default function UniversityDetail({ uni: slug }: UniversityDetailProps) {
	const university = getUniversityBySlug(slug);

	const [activeFacultyId, setActiveFacultyId] = useState<string>(
		university?.faculties[0]?.id ?? "",
	);

	const t = getTranslations(defaultLocale);
	const detailCopy = t.universityDetail;
	const heading = useRouteHeadingFocus();

	if (!university) {
		return (
			<BaseLayout>
				<Header locale={defaultLocale} />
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
								to="/universities"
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
				<Footer locale={defaultLocale} />
			</BaseLayout>
		);
	}

	const activeFaculty = university.faculties.find(
		(f) => f.id === activeFacultyId,
	) ||
		university.faculties[0] || {
			id: "",
			tabLabel: { en: "", bs: "" },
			name: { en: "", bs: "" },
			programs: [],
		};

	const locale = defaultLocale;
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
			<Header locale={defaultLocale} />
			<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
				<Container>
					{/* Back link */}
					<div className="pt-6">
						<Link
							to="/universities"
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf px-3 font-sans text-base font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							<span aria-hidden="true">‹</span> {detailCopy.backToUniversities}
						</Link>
					</div>

					{/* University Name */}
					<h1
						ref={heading}
						tabIndex={-1}
						className="mt-4 font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[48px] lg:leading-[56px]"
					>
						{uniFullName}
					</h1>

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
					<h2 className="mt-12 font-display text-[28px] font-semibold leading-[34px] text-text lg:mt-16 lg:text-[36px] lg:leading-[42px]">
						{detailCopy.programsHeading}
					</h2>

					{/* Faculty tabs and programs */}
					<div className="mt-6">
						{/* Faculty picker (Mobile: dropdown, Desktop: tabs) */}
						<div className="relative lg:hidden">
							<select
								aria-label={detailCopy.programsHeading}
								value={activeFacultyId}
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
							className="mt-6 flex flex-col gap-2 lg:flex-row lg:items-baseline lg:justify-between"
						>
							<h3 className="font-display text-[23px] font-semibold leading-tight text-text lg:text-[28px]">
								{activeFaculty.name[locale] || activeFaculty.name.en}
							</h3>
							<span className="font-sans text-sm text-muted lg:text-base">
								{programCountText}
							</span>
						</div>

						{/* Program grid */}
						<div className="mt-4 grid auto-rows-fr grid-cols-2 gap-3 lg:mt-6 lg:grid-cols-3">
							{activeFaculty.programs.map((program, index) => {
								const programName = program.name[locale] || program.name.en;
								const cardHref = `/programs/${program.slug}`;
								const variant = index % 2 === 0 ? "a" : "b";
								const radiusClass =
									variant === "a"
										? "rounded-tl-[8px] rounded-tr-[24px] rounded-bl-[24px] rounded-br-[8px]"
										: "rounded-tl-[24px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[24px]";

								return (
									<a
										key={program.id}
										href={cardHref}
										className={`group flex min-h-[76px] flex-col justify-center border-[1.5px] border-sage bg-surface p-4 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:min-h-[76px] lg:px-5 lg:rounded-tl-[8px] lg:rounded-tr-[24px] lg:rounded-bl-[24px] lg:rounded-br-[8px] ${radiusClass}`}
									>
										<span className="font-sans text-sm font-medium text-text group-hover:underline lg:text-base">
											{programName}
										</span>
									</a>
								);
							})}
						</div>
					</div>
				</Container>

				{/* University forum section */}
				<div className="mt-16 bg-forum-bg py-12 lg:py-16">
					<Container>
						<div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
							<div>
								<h2 className="font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[40px] lg:leading-[47px]">
									{uniName} Forum
								</h2>
								<p className="mt-3 font-sans text-base text-muted lg:text-lg">
									{detailCopy.forum.intro}
								</p>
							</div>
							<a
								href="/login"
								className="inline-flex min-h-11 items-center justify-center rounded-[6px_18px] bg-btn-primary-bg px-5 font-sans text-base font-bold text-btn-primary-text border-2 border-btn-primary-border shadow-sm transition-transform hover:scale-101 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text self-start lg:self-auto"
							>
								{detailCopy.forum.signIn}
							</a>
						</div>

						{/* Threads */}
						<div className="mt-8 flex flex-col gap-6 lg:mt-10">
							{university.forumThreads.length === 0 ? (
								<div className="rounded-campus border-[1.5px] border-sage bg-surface p-8 text-center">
									<h3 className="font-display text-2xl font-semibold text-text">
										{detailCopy.forum.empty.heading}
									</h3>
									<p className="mt-2 text-muted">
										{detailCopy.forum.empty.body}
									</p>
								</div>
							) : (
								university.forumThreads.map((thread) => (
									<article
										key={thread.id}
										className="rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-7"
									>
										<span className="font-sans text-sm font-bold text-muted">
											{thread.author} · {thread.role}
										</span>
										<h3 className="mt-2 font-display text-[23px] font-semibold leading-[28px] text-text lg:text-[28px] lg:leading-[34px]">
											{thread.title[locale] || thread.title.en}
										</h3>
										<span className="mt-3 inline-block font-sans text-sm font-bold text-muted">
											{thread.replies.length > 0
												? `${thread.replies.length} replies`
												: detailCopy.forum.noReplies}
										</span>

										{thread.replies.length > 0 && (
											<div className="mt-4 border-t border-sage pt-4">
												{thread.replies.map((reply) => (
													<div
														key={reply.id}
														className="relative mt-4 first:mt-0"
													>
														<div className="absolute left-3 top-6 bottom-0 w-px bg-sage" />
														<div className="pl-6">
															<ForumThreadReply reply={reply} />
														</div>
													</div>
												))}
											</div>
										)}
									</article>
								))
							)}
						</div>
					</Container>
				</div>
			</main>
			<Footer locale={defaultLocale} />
		</BaseLayout>
	);
}
