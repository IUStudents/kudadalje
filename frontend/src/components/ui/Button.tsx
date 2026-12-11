import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

type ButtonProps = {
	variant: "primary-dark" | "sage";
	href: string;
	children: ReactNode;
	className?: string;
};

export default function Button({
	variant,
	href,
	children,
	className = "",
}: ButtonProps) {
	const variantClass =
		variant === "primary-dark"
			? "bg-btn-primary-bg text-btn-primary-text border-2 border-btn-primary-border shadow-[0_4px_10px_rgba(0,0,0,0.20)]"
			: "bg-btn-secondary-bg text-btn-secondary-text border-2 border-btn-secondary-border shadow-[0_4px_10px_rgba(0,0,0,0.10)]";

	return (
		<Link
			to={href}
			className={`flex h-13 w-full cursor-pointer items-center justify-center rounded-leaf px-5 text-center font-sans text-[16px] font-bold transition-[filter,transform] hover:brightness-95 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${variantClass} ${className}`}
		>
			{children}
		</Link>
	);
}
