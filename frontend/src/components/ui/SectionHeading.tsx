import type { ReactNode } from "react";

type SectionHeadingProps = {
	id?: string;
	children: ReactNode;
	className?: string;
};

export default function SectionHeading({
	id,
	children,
	className = "",
}: SectionHeadingProps) {
	return (
		<h2
			id={id}
			className={`font-display text-[28px] leading-tight font-semibold text-text ${className}`}
			style={{ fontVariationSettings: "'SOFT' 0, 'WONK' 1" }}
		>
			{children}
		</h2>
	);
}
