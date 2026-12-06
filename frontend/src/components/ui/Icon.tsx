import type { SVGProps } from "react";

export type IconName =
	| "engineering"
	| "economics"
	| "medicine"
	| "law"
	| "psychology"
	| "search"
	| "account"
	| "close"
	| "mobile-menu"
	| "grid"
	| "pharmacy"
	| "sun"
	| "moon"
	| "arrow-right"
	| "book-dark"
	| "book-light";

interface IconProps extends SVGProps<SVGSVGElement> {
	name: IconName;
	width?: number | string;
	height?: number | string;
}

export function Icon({
	name,
	width = 24,
	height = 24,
	className = "",
	...props
}: IconProps) {
	return (
		<svg
			width={width}
			height={height}
			aria-hidden="true"
			className={`inline-block shrink-0 ${className}`}
			{...props}
		>
			<use href={`/assets/icons/sprite.svg#${name}`} />
		</svg>
	);
}
