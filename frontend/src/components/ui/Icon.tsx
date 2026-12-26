import type { SVGProps } from "react";

export type IconName =
	| "engineering"
	| "economics"
	| "medicine"
	| "law"
	| "psychology"
	| "search"
	| "account"
	| "logout"
	| "settings"
	| "pen"
	| "trash"
	| "bookmark"
	| "bookmark-outline"
	| "website"
	| "linkedin"
	| "github"
	| "close"
	| "mobile-menu"
	| "grid"
	| "pharmacy"
	| "sun"
	| "moon"
	| "arrow-right"
	| "arrow-left"
	| "book-dark"
	| "book-light"
	| "user-v1"
	| "user-v2"
	| "user-v3"
	| "student-v1"
	| "student-v2"
	| "student-v3"
	| "alumni-v1"
	| "alumni-v2"
	| "eif-v1"
	| "eif-v2"
	| "eye"
	| "eye-off"
	| "share"
	| "link"
	| "copy"
	| "report"
	| "image"
	| "results";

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
