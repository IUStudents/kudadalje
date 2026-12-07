import type { ReactNode } from "react";

type ContainerProps = {
	as?: "div" | "header" | "footer" | "nav";
	children: ReactNode;
	className?: string;
} & DataAttributes;

type DataAttributes = {
	[K in `data-${string}`]?: string;
};

/**
 * Design container: max 1200px wide, 20px page gutter on every breakpoint.
 */
export default function Container({
	as: Tag = "div",
	children,
	className = "",
	...data
}: ContainerProps) {
	return (
		<Tag className={`mx-auto w-full max-w-300 px-5 ${className}`} {...data}>
			{children}
		</Tag>
	);
}
