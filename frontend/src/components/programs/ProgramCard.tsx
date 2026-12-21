import { Link } from "@tanstack/react-router";
import { programLink } from "../../data/navigation";
import type { ProgramSummary } from "../../data/popularPrograms";
import type { Locale } from "../../lib/locale";
import { Icon } from "../ui/Icon";

export default function ProgramCard({
	program,
	locale,
}: {
	program: ProgramSummary;
	locale: Locale;
}) {
	return (
		<Link
			{...programLink(locale, program.uni, program.faculty, program.program)}
			className="group flex min-h-39.5 min-w-0 flex-col items-center justify-between gap-3 rounded-[8px_24px] border border-text bg-surface px-3 py-4 text-center font-sans text-text shadow-lg max-sm:even:rounded-[24px_8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text motion-safe:lg:transition-transform motion-safe:lg:duration-300 motion-safe:lg:hover:-translate-y-1"
		>
			<span
				aria-hidden="true"
				className="flex size-10 shrink-0 items-center justify-center rounded-[4px_10px] bg-sage"
			>
				<Icon name={program.icon} className="size-5" />
			</span>
			<span className="text-sm font-bold leading-tight text-balance wrap-anywhere group-hover:underline underline-offset-2 lg:text-base">
				{program.name}
			</span>
			<span className="text-xs font-bold tracking-wide text-muted">
				{program.university}
			</span>
		</Link>
	);
}
