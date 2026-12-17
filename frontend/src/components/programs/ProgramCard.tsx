import { getRouteApi, Link } from "@tanstack/react-router";
import type { ProgramSummary } from "../../data/popularPrograms";
import type { Translations } from "../../lib/locale.ts";
import { Icon, type IconName } from "../ui/Icon.tsx";

const homeRoute = getRouteApi("/{-$locale}/");

type ProgramKey = keyof Translations<"home">["home"]["popular"]["programs"];

type ProgramCardProps = {
	program: ProgramSummary & { nameKey: ProgramKey; iconId: IconName };
	variant: "a" | "b" | "c";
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
	const programText =
		homeRoute.useLoaderData().t.home.popular.programs[program.nameKey];
	let radiusClass: string;
	let iconBgClass: string;
	if (variant === "c" || variant === "a") {
		radiusClass =
			"rounded-tl-[8px] rounded-tr-[24px] rounded-bl-[24px] rounded-br-[8px]";
		iconBgClass =
			"rounded-tl-[4px] rounded-tr-[10px] rounded-bl-[10px] rounded-br-[4px]";
	} else {
		radiusClass =
			"rounded-tl-[24px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[24px]";
		iconBgClass =
			"rounded-tl-[10px] rounded-tr-[4px] rounded-bl-[4px] rounded-br-[10px]";
	}

	return (
		<Link
			to={program.href}
			className={`group flex min-h-39.5 flex-col border border-text bg-surface p-4 lg:p-5 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:hover:-translate-y-1 lg:hover:scale-102 lg:transition-transform lg:duration-300 lg:ease-in-out ${radiusClass} ${className}`}
		>
			<span className="flex items-center gap-3">
				<span
					aria-hidden="true"
					className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage text-text ${iconBgClass}`}
				>
					<Icon name={program.iconId} className="size-5" />
				</span>
				<span className="min-w-0 flex-1 text-center font-sans text-[14px] lg:text-[16px] leading-tight font-bold text-text hover:underline decoration-1 underline-offset-2">
					{programText.name}
				</span>
			</span>
			<p className="my-auto text-center font-sans text-xs leading-snug text-text">
				{programText.description}
			</p>
		</Link>
	);
}
