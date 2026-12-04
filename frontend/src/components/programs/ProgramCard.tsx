import type { ProgramSummary } from "../../data/popularPrograms";
import IconCode from "../icons/IconCode";

type ProgramCardProps = {
	program: ProgramSummary & { name: string; description: string };
	variant: "a" | "b";
	className?: string;
};

/**
 * Mirrored-corner program card (design T6.3): white surface, 1px border,
 * sage icon tile, no shadow. `variant` flips which corners are rounded.
 */
export default function ProgramCard({
	program,
	variant,
	className = "",
}: ProgramCardProps) {
	const radiusClass =
		variant === "a"
			? "rounded-tl-[8px] rounded-tr-[24px] rounded-bl-[24px] rounded-br-[8px]"
			: "rounded-tl-[24px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[24px]";

	return (
		<a
			href={program.href}
			className={`group flex min-h-39.5 flex-col border border-text bg-surface p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${radiusClass} ${className}`}
		>
			<span className="flex items-center gap-2.5">
				<span
					aria-hidden="true"
					className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage text-text"
				>
					<IconCode className="size-5" />
				</span>
				<span className="font-sans text-[14px] leading-tight font-bold text-text">
					{program.name}
				</span>
			</span>
			<p className="mt-auto pt-6 font-sans text-[12px] leading-snug text-muted">
				{program.description}
			</p>
		</a>
	);
}
