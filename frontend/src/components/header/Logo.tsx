import { getRouteApi, Link, useMatches } from "@tanstack/react-router";
import { type MouseEventHandler, useEffect, useRef } from "react";

const rootRoute = getRouteApi("__root__");

function scrollToTop() {
	const distance = window.scrollY;
	if (
		distance <= 0 ||
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		window.scrollTo({ top: 0, behavior: "instant" });
		return;
	}

	const duration = Math.min(720, Math.max(300, Math.sqrt(distance) * 15));
	const start = performance.now();
	const controller = new AbortController();
	let frame: number;
	function cancel() {
		cancelAnimationFrame(frame);
		controller.abort();
	}
	function step(now: number) {
		const t = Math.min(1, Math.max(0, (now - start) / duration));
		// Smoothstep accelerates from rest and eases to a stop at the top.
		const progress = t * t * (3 - 2 * t);
		window.scrollTo({ top: distance * (1 - progress), behavior: "instant" });
		if (t < 1) frame = requestAnimationFrame(step);
		else controller.abort();
	}

	for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
		window.addEventListener(event, cancel, {
			passive: true,
			signal: controller.signal,
		});
	}
	frame = requestAnimationFrame(step);
	return cancel;
}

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
	const isHome = useMatches({
		select: (matches) => matches.at(-1)?.routeId === "/{-$locale}/",
	});
	const { locale, t } = rootRoute.useLoaderData();
	const cancelScroll = useRef<(() => void) | undefined>(undefined);
	useEffect(() => () => cancelScroll.current?.(), []);

	const handleClick: MouseEventHandler<HTMLAnchorElement> = (event) => {
		onClick?.(event);
		if (
			!isHome ||
			event.defaultPrevented ||
			event.button !== 0 ||
			event.ctrlKey ||
			event.metaKey ||
			event.altKey ||
			event.shiftKey
		)
			return;
		event.preventDefault();
		cancelScroll.current?.();
		document.getElementById("hero-heading")?.focus({ preventScroll: true });
		cancelScroll.current = scrollToTop();
	};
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
			params={{ locale: locale === "en" ? "en" : undefined }}
			preload={isHome ? false : undefined}
			aria-label={isHome ? t.common.header.backToTop : undefined}
			onClick={handleClick}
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
