import IconGrid from "../icons/IconGrid";

type SeeAllProgramsCardProps = {
	label: string;
	href: string;
	className?: string;
};

/**
 * Mobile-only "All programs" tile that fills the last grid slot — sage
 * surface, grid icon, underlined label (design T6.5).
 */
export default function SeeAllProgramsCard({
	label,
	href,
	className = "",
}: SeeAllProgramsCardProps) {
	return (
		<a
			href={href}
			className={`flex min-h-39.5 flex-col items-center justify-center gap-3 rounded-tl-[24px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[24px] border border-text bg-sage p-4 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:hidden ${className}`}
		>
			<IconGrid className="size-6 text-text" />
			<span className="font-sans text-[14px] font-bold text-text underline decoration-1 underline-offset-4">
				{label}
			</span>
		</a>
	);
}
