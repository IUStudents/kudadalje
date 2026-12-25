import { Link, useSearch } from "@tanstack/react-router";
import type { Author } from "../../lib/forum/api";
import type { Locale, Translations } from "../../lib/locale";

export type ForumCopy = Translations<"profile" | "universityDetail">;

export default function ForumAuthor({
	author,
	question,
	reply,
	uni,
	t,
	locale,
}: {
	author: Author;
	question: string;
	reply?: string;
	uni: string;
	t: ForumCopy;
	locale: Locale;
}) {
	const faculty = useSearch({
		from: "/{-$locale}/universities/$uni",
		select: (s) => s.faculty,
	});
	if (!author.username || !author.role)
		return <span>{t.universityDetail.forum.deletedUser}</span>;
	return (
		<span className="wrap-anywhere">
			<Link
				to="/{-$locale}/profile/$username"
				params={{
					locale: locale === "en" ? "en" : undefined,
					username: author.username,
				}}
				search={{ from: uni, faculty, question, reply }}
				className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2"
			>
				{author.displayName}
			</Link>{" "}
			· {t.profile.dashboard.roles[author.role]}
		</span>
	);
}
