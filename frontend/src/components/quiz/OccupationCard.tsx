import { Link } from "@tanstack/react-router";
import { useId, useState } from "react";
import { programLink } from "../../data/navigation";
import type { Locale } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import type { OccupationSummary, QuizCopy } from "../../lib/quiz/resultSummary";
import { Icon } from "../ui/Icon";

const PREVIEW_COUNT = 3;

type OccupationCardProps = {
	occupation: OccupationSummary;
	locale: Locale;
	t: QuizCopy["results"];
	/** Heading level of the occupation name. */
	level: 3 | 4;
};

export default function OccupationCard({
	occupation,
	locale,
	t,
	level,
}: OccupationCardProps) {
	const [expanded, setExpanded] = useState(false);
	const listId = useId();
	const { name, matchLabel, reason, programs } = occupation;
	const Heading = level === 3 ? "h3" : "h4";
	const Subheading = level === 3 ? "h4" : "h5";
	const visible = expanded ? programs : programs.slice(0, PREVIEW_COUNT);

	return (
		<li className="flex flex-col gap-3 rounded-campus border-[1.5px] border-sage bg-surface p-4 text-text wrap-anywhere lg:p-6">
			<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<Heading className="font-display text-xl font-semibold lg:text-2xl">
					{name}
				</Heading>
				<span className="font-bold text-muted">{matchLabel}</span>
			</div>
			<p className="text-sm">{reason}</p>
			<Subheading className="mt-1 text-sm font-bold text-muted">
				{t.studyHeading}
			</Subheading>
			<ul id={listId} className="divide-y divide-sage border-y border-sage">
				{visible.map((program) => (
					<li key={`${program.uni}/${program.faculty}/${program.program}`}>
						<Link
							{...programLink(
								locale,
								program.uni,
								program.faculty,
								program.program,
							)}
							className="group flex min-h-11 items-center justify-between gap-3 rounded-leaf px-2 py-3 hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2"
						>
							<span className="flex min-w-0 flex-col gap-0.5">
								<span className="font-bold group-hover:underline">
									{program.name}
								</span>
								<span className="text-sm text-muted">{program.place}</span>
								<span className="text-sm text-muted">{program.facts}</span>
								{program.filterWarning && (
									<span className="text-sm font-bold text-muted italic">
										{program.filterWarning}
									</span>
								)}
							</span>
							<Icon name="arrow-right" className="size-5 shrink-0 text-muted" />
						</Link>
					</li>
				))}
			</ul>
			{programs.length > PREVIEW_COUNT && (
				<button
					type="button"
					aria-expanded={expanded}
					aria-controls={listId}
					onClick={() => setExpanded(!expanded)}
					className="inline-flex min-h-11 cursor-pointer items-center self-start rounded-leaf px-2 font-bold text-muted underline underline-offset-4 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					{expanded
						? t.showLess
						: formatMessage(t.showAll, { count: programs.length })}
					<span className="sr-only"> · {name}</span>
				</button>
			)}
		</li>
	);
}
