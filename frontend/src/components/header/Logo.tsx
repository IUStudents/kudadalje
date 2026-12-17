import { Link } from "@tanstack/react-router";
import type { MouseEventHandler } from "react";

type LogoProps = {
	onClick?: MouseEventHandler<HTMLAnchorElement>;
	className?: string;
	/** Overrides the wordmark / `.info` colours — used by the dark footer. */
	tone?: "default" | "inverted";
};

export default function Logo({
	onClick,
	className = "",
	tone = "default",
}: LogoProps) {
	const markClass = tone === "inverted" ? "text-on-inverse" : "text-text";
	const infoClass =
		tone === "inverted" ? "text-on-inverse-muted" : "text-muted";
	const focusClass =
		tone === "inverted"
			? "focus-visible:outline-on-inverse"
			: "focus-visible:outline-text";
	return (
		<Link
			to="/{-$locale}"
			onClick={onClick}
			className={`inline-flex items-baseline gap-0.5 py-1.5 whitespace-nowrap no-underline hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 ${focusClass} ${className}`}
		>
			<span
				className={`font-display text-[22px] leading-normal font-semibold ${markClass}`}
				style={{ fontVariationSettings: "'SOFT' 0, 'WONK' 1" }}
			>
				KudaDalje
			</span>
			<span
				className={`font-sans text-sm leading-normal font-normal ${infoClass}`}
				style={{ fontVariationSettings: "'opsz' 14" }}
			>
				.info
			</span>
		</Link>
	);
}
