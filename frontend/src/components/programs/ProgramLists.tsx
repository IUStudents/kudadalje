import type { ProgramDetailData } from "../../data/programs";
import type { Translations } from "../../lib/locale";

export default function ProgramLists({
	details,
	copy,
	grouped = false,
}: {
	details: ProgramDetailData["details"];
	copy: Translations<"programDetail">["programDetail"];
	grouped?: boolean;
}) {
	const Heading = grouped ? "h4" : "h3";
	return (["pros", "cons"] as const).map((key) => {
		const items = details[key];
		return (
			<div
				key={key}
				className={`text-[15px] text-muted lg:text-[17px] ${grouped ? "" : "rounded-campus border-[1.5px] border-sage bg-surface p-4 lg:min-h-35"}`}
			>
				<Heading className="mb-3 flex items-center gap-3 font-display text-[19px] font-semibold text-text lg:mb-6">
					<span
						aria-hidden="true"
						className={`grid size-7.5 shrink-0 place-items-center rounded-full font-sans font-bold text-campus-ink ${key === "pros" ? "bg-campus-private" : "bg-campus-public"}`}
					>
						{key === "pros" ? "+" : "−"}
					</span>
					{copy[key]}
				</Heading>
				{items?.length ? (
					<ul className="list-disc space-y-2 pl-5">
						{items.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				) : (
					<p>{copy.pending}</p>
				)}
			</div>
		);
	});
}
