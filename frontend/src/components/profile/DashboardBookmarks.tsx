import { Link } from "@tanstack/react-router";
import { localizeHref, programLink } from "../../data/navigation";
import { getUniversityBySlug } from "../../data/universities";
import { discussionDate } from "../../lib/activity";
import { type DashboardBookmark, getMyBookmarks } from "../../lib/api";
import type { Locale } from "../../lib/locale";
import { ActivityList, type ActivityProps } from "./DashboardActivity";
import EmptyState from "./EmptyState";

/** Undefined when the local catalog has no page for the saved item. */
function bookmarkLink(item: DashboardBookmark, locale: Locale) {
	const { universitySlug: uni, facultySlug, programSlug } = item;
	const university = getUniversityBySlug(uni);
	if (!university) return;
	const params = { locale: locale === "en" ? "en" : undefined, uni };
	const to = "/{-$locale}/universities/$uni" as const;
	if (item.type === "university") return { to, params };

	const faculty = university.faculties.find(({ id }) => id === facultySlug);
	if (!faculty) return;
	if (item.type === "faculty")
		return { to, params, search: { faculty: faculty.id }, hash: "faculty" };

	const program = faculty.programs.find(({ slug }) => slug === programSlug);
	return program && programLink(locale, uni, faculty.id, program.slug);
}

export default function DashboardBookmarks(props: ActivityProps) {
	const { locale, t } = props;
	return (
		<ActivityList
			{...props}
			section={`bookmarks:${locale}`}
			load={getMyBookmarks(locale)}
			empty={
				<EmptyState
					title={t.noBookmarks}
					description={t.noBookmarksText}
					action={t.explore}
					href={localizeHref("/universities", locale)}
				/>
			}
		>
			{(item) => {
				const link = bookmarkLink(item, locale);
				return (
					<>
						<div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
							<span className="font-bold">{t[item.type]}</span>
							<time dateTime={item.createdAt}>
								{discussionDate(item.createdAt, locale)}
							</time>
						</div>
						<h2 className="mt-2 wrap-anywhere font-display text-[25px] font-semibold leading-tight text-text">
							{link ? (
								<Link
									{...link}
									className="flex min-h-11 items-center hover:underline focus-visible:outline-2"
								>
									{item.name}
								</Link>
							) : (
								<span className="flex min-h-11 items-center">{item.name}</span>
							)}
						</h2>
						{item.type !== "university" && (
							<p className="mt-auto pt-2 text-sm text-muted">
								{getUniversityBySlug(item.universitySlug)?.name[locale] ??
									item.universitySlug}
							</p>
						)}
					</>
				);
			}}
		</ActivityList>
	);
}
