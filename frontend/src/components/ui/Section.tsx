import type { ReactNode } from "react";
import Container from "./Container";

type SectionProps = {
	id?: string;
	"aria-labelledby"?: string;
	"aria-label"?: string;
	/** Block padding: sm = 32, md = 56, lg = 64, xl = 72 (design spec §2.3) */
	padding?: "sm" | "md" | "lg" | "xl" | "xxl" | "none";
	bg?: string;
	children: ReactNode;
	className?: string;
	innerClassName?: string;
};

const paddingClass = {
	none: "",
	sm: "py-8",
	md: "py-14",
	lg: "py-16",
	xl: "py-18",
	xxl: "py-20",
} as const;

export default function Section({
	id,
	"aria-labelledby": ariaLabelledBy,
	"aria-label": ariaLabel,
	padding = "lg",
	bg = "bg-bg",
	children,
	className = "",
	innerClassName = "",
}: SectionProps) {
	return (
		<section
			id={id}
			aria-labelledby={ariaLabelledBy}
			aria-label={ariaLabel}
			className={`${bg} ${paddingClass[padding]} ${className}`}
		>
			<Container className={innerClassName}>{children}</Container>
		</section>
	);
}
