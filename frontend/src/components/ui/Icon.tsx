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
	| "arrow-right";

interface IconProps extends SVGProps<SVGSVGElement> {
	name: IconName;
	size?: number | string;
}

export function Icon({ name, size = 24, className = "", ...props }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			aria-hidden="true"
			className={`inline-block shrink-0 ${className}`}
			{...props}
		>
			<use href={`/assets/icons/sprite.svg#${name}`} />
		</svg>
	);
}
