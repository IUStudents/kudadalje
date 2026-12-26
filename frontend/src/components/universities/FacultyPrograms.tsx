import {
	getRouteApi,
	Link,
	useNavigate,
	useRouter,
} from "@tanstack/react-router";
import { programLink } from "../../data/navigation";
import { isForumId } from "../../lib/forum/intent";
import type { Locale, Translations } from "../../lib/locale";
import { rememberProgramLink } from "../../lib/navigationHistory";
import type { PublicUniversityDetail } from "../../lib/universityCatalog";
import BookmarkButton, { type BookmarkControl } from "../ui/BookmarkButton";

const route = getRouteApi("/{-$locale}/universities/$uni");

export default function FacultyPrograms({
	university,
	locale,
	t: { universityDetail: detailCopy },
	bookmarkForProgram,
}: {
	university: PublicUniversityDetail;
	locale: Locale;
	t: Translations<"universityDetail">;
	bookmarkForProgram: (
		facultySlug: string,
		programSlug: string,
		name: string,
		anchor: string,
	) => BookmarkControl;
}) {
	const { slug, faculties } = university;
	const router = useRouter();
	const facultyParam = route.useSearch({ select: (search) => search.faculty });
	const navigate = useNavigate();

	const firstFaculty = faculties[0];
	if (!firstFaculty) {
		return (
			<>
				<h2
					id="faculty"
					className="scroll-mt-24 mt-12 font-display text-[28px] font-semibold leading-[34px] text-text lg:mt-16 lg:text-[36px] lg:leading-[42px]"
				>
					{detailCopy.programsHeading}
				</h2>
				<div
					role="status"
					className="mt-6 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text"
				>
					<h3 className="font-display text-2xl font-semibold">
						{detailCopy.noFacultiesHeading}
					</h3>
					<p className="mt-2 text-muted">{detailCopy.noFacultiesBody}</p>
				</div>
			</>
		);
	}

	const activeFaculty =
		faculties.find((f) => f.slug === facultyParam || f.id === facultyParam) ??
		firstFaculty;

	function setActiveFacultySlug(facultySlug: string) {
		if (facultySlug === activeFaculty.slug) return;
		void navigate({
			to: "/{-$locale}/universities/$uni",
			params: { locale: locale === "en" ? "en" : undefined, uni: slug },
			search: (prev) => ({ faculty: facultySlug, question: prev.question }),
			hash: (prev = "") =>
				prev.startsWith("reply-") || isForumId(prev) ? prev : "",
			resetScroll: false,
			replace: true,
		});
	}

	const programCountText =
		activeFaculty.programs.length === 1
			? detailCopy.programCountOne.replace("{count}", "1")
			: detailCopy.programCountMany.replace(
					"{count}",
					String(activeFaculty.programs.length),
				);

	return (
		<>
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
						value={activeFaculty.slug}
						onChange={(e) => setActiveFacultySlug(e.target.value)}
						className="h-11 w-full appearance-none rounded-leaf border-2 border-sage bg-surface px-4 pr-10 font-sans text-sm font-bold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
					>
						{faculties.map((faculty) => (
							<option key={faculty.id} value={faculty.slug}>
								{faculty.name}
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
					className="hidden min-h-11 w-full gap-2 overflow-x-auto pb-2 lg:flex lg:gap-2"
				>
					{faculties.map((faculty, index) => {
						const isSelected = faculty.slug === activeFaculty.slug;
						return (
							<button
								type="button"
								key={faculty.id}
								role="tab"
								aria-selected={isSelected}
								aria-controls="faculty-programs"
								id={`tab-${faculty.slug}`}
								tabIndex={isSelected ? 0 : -1}
								onClick={() => setActiveFacultySlug(faculty.slug)}
								onKeyDown={(e) => {
									let nextIndex = index;
									if (e.key === "ArrowRight") {
										nextIndex = (index + 1) % faculties.length;
									} else if (e.key === "ArrowLeft") {
										nextIndex =
											(index - 1 + faculties.length) % faculties.length;
									} else if (e.key === "Home") {
										nextIndex = 0;
									} else if (e.key === "End") {
										nextIndex = faculties.length - 1;
									} else {
										return;
									}
									e.preventDefault();
									const nextFaculty = faculties[nextIndex];
									if (!nextFaculty) return;
									setActiveFacultySlug(nextFaculty.slug);
									const tab = document.getElementById(
										`tab-${nextFaculty.slug}`,
									);
									tab?.focus({ preventScroll: true });
									tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
								}}
								className={`inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[6px_18px] px-4 py-2 font-sans text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:text-base ${
									isSelected
										? "bg-btn-primary-bg text-btn-primary-text border-2 border-btn-primary-border"
										: "bg-surface text-muted border-[1.5px] border-sage hover:text-text"
								}`}
							>
								{faculty.name}
							</button>
						);
					})}
				</div>

				{/* Selected faculty header & count */}
				<div
					role="tabpanel"
					id="faculty-programs"
					aria-labelledby={`tab-${activeFaculty.slug}`}
					className="mt-6"
				>
					<div className="flex flex-wrap items-center gap-3">
						<div className="flex min-w-0 items-center gap-2">
							<h3 className="min-w-0 wrap-anywhere font-display text-[23px] font-semibold leading-tight text-text lg:text-[28px]">
								{activeFaculty.name}
							</h3>
						</div>
						<span className="ml-auto font-sans text-sm text-muted lg:text-base">
							{programCountText}
						</span>
					</div>

					{/* Program grid */}
					{activeFaculty.programs.length === 0 ? (
						<p
							role="status"
							className="mt-4 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-muted lg:mt-6"
						>
							{detailCopy.noProgramsBody}
						</p>
					) : (
						<div className="mt-4 grid auto-rows-fr grid-cols-2 gap-3 lg:mt-6 lg:grid-cols-3">
							{activeFaculty.programs.map((program) => {
								const anchor = `program-${program.slug}`;
								return (
									<div
										key={program.id}
										id={anchor}
										className="relative flex min-h-[76px] scroll-mt-28 items-center justify-between gap-1 rounded-campus border-[1.5px] border-sage bg-surface p-3 text-text max-sm:flex-col max-sm:items-end max-sm:p-2"
									>
										<Link
											onClick={(event) => {
												if (
													!event.ctrlKey &&
													!event.metaKey &&
													!event.shiftKey &&
													!event.altKey &&
													event.button === 0
												) {
													rememberProgramLink(
														router.state.location,
														program.slug,
													);
												}
											}}
											{...programLink(
												locale,
												slug,
												activeFaculty.slug,
												program.slug,
											)}
											className="flex min-h-11 min-w-0 items-center max-sm:self-stretch text-sm font-medium wrap-anywhere after:absolute after:inset-0 after:rounded-campus hover:underline focus-visible:outline-none focus-visible:after:outline-2 lg:text-base"
										>
											{program.name}
										</Link>
										<BookmarkButton
											variant="compact"
											name={program.name}
											bookmark={bookmarkForProgram(
												activeFaculty.slug,
												program.slug,
												program.name,
												anchor,
											)}
										/>
									</div>
								);
							})}
						</div>
					)}
				</div>
			</div>
		</>
	);
}
