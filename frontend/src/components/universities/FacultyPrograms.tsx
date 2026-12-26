import {
	getRouteApi,
	Link,
	useNavigate,
	useRouter,
} from "@tanstack/react-router";
import { programLink } from "../../data/navigation";
import type { University } from "../../data/universities";
import { isForumId } from "../../lib/forum/intent";
import type { Locale, Translations } from "../../lib/locale";
import { rememberProgramLink } from "../../lib/navigationHistory";
import BookmarkButton, { type BookmarkControl } from "../ui/BookmarkButton";

const route = getRouteApi("/{-$locale}/universities/$uni");

export default function FacultyPrograms({
	university,
	locale,
	t: { universityDetail: detailCopy },
	bookmarkForProgram,
}: {
	university: University;
	locale: Locale;
	t: Translations<"universityDetail">;
	bookmarkForProgram: (
		facultySlug: string,
		programSlug: string,
		name: string,
		anchor: string,
	) => BookmarkControl;
}) {
	const { slug } = university;
	const router = useRouter();
	const facultyId = route.useSearch({ select: (search) => search.faculty });
	const activeFaculty = university.faculties.find((f) => f.id === facultyId) ||
		university.faculties[0] || {
			id: "",
			tabLabel: { en: "", bs: "" },
			name: { en: "", bs: "" },
			programs: [],
		};

	const navigate = useNavigate();
	function setActiveFacultyId(faculty: string) {
		if (faculty === activeFaculty.id) return;
		void navigate({
			to: "/{-$locale}/universities/$uni",
			params: { locale: locale === "en" ? "en" : undefined, uni: slug },
			search: (prev) => ({ faculty, question: prev.question }),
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
					{university.faculties.map((faculty, index) => {
						const isSelected = faculty.id === activeFaculty.id;
						const tabLabel = faculty.tabLabel[locale] || faculty.tabLabel.en;
						return (
							<button
								type="button"
								key={faculty.id}
								role="tab"
								aria-selected={isSelected}
								aria-controls="faculty-programs"
								id={`tab-${faculty.id}`}
								tabIndex={isSelected ? 0 : -1}
								onClick={() => setActiveFacultyId(faculty.id)}
								onKeyDown={(e) => {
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
									const tab = document.getElementById(`tab-${nextFaculty.id}`);
									tab?.focus({ preventScroll: true });
									tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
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
					id="faculty-programs"
					aria-labelledby={`tab-${activeFaculty.id}`}
					className="mt-6"
				>
					<div className="flex flex-wrap items-center gap-3">
						<div className="flex min-w-0 items-center gap-2">
							<h3 className="min-w-0 wrap-anywhere font-display text-[23px] font-semibold leading-tight text-text lg:text-[28px]">
								{activeFaculty.name[locale] || activeFaculty.name.en}
							</h3>
						</div>
						<span className="ml-auto font-sans text-sm text-muted lg:text-base">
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
												rememberProgramLink(router.state.location, program.id);
											}
										}}
										{...programLink(
											locale,
											slug,
											activeFaculty.id,
											program.slug,
										)}
										className="flex min-h-11 min-w-0 items-center max-sm:self-stretch text-sm font-medium wrap-anywhere after:absolute after:inset-0 after:rounded-campus hover:underline focus-visible:outline-none focus-visible:after:outline-2 lg:text-base"
									>
										{programName}
									</Link>
									<BookmarkButton
										variant="compact"
										name={programName}
										bookmark={bookmarkForProgram(
											activeFaculty.id,
											program.slug,
											programName,
											`program-${program.id}`,
										)}
									/>
								</div>
							);
						})}
					</div>
				</div>
			</div>
		</>
	);
}
