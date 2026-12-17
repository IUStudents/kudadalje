import { Link } from "@tanstack/react-router";
import { Icon } from "../ui/Icon.tsx";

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
		<Link
			to={href}
			className={`flex min-h-39.5 flex-col items-center justify-center gap-3 rounded-tl-3xl rounded-tr-lg rounded-bl-lg rounded-br-3xl bg-none p-4 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:hidden ${className}`}
		>
			<Icon name="grid" className="size-6" />
			<span className="font-sans text-4 font-bold text-text hover:underline decoration-1 underline-offset-2">
				{label}
			</span>
		</Link>
	);
}
