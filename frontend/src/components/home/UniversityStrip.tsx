import { getRouteApi, Link } from "@tanstack/react-router";
import { type FocusEvent, useEffect, useRef, useState } from "react";
import { universitiesData } from "../../data/universities";
import type { Locale } from "../../lib/locale.ts";

const localeRoute = getRouteApi("/{-$locale}");
const homeRoute = getRouteApi("/{-$locale}/");
const pixelsPerSecond = 40;

// The CSS animation supplies normal travel. Repay only the timeline milliseconds
// missed during a visible hover, so a full lap needs no special handling.
function watchPlayback(
	section: HTMLElement,
	row: HTMLElement,
	reduced: MediaQueryList,
) {
	const canHover = window.matchMedia("(hover: hover)");
	let visible = false;
	let hoverStart: number | undefined;
	let remaining = 0;
	let frame = 0;

	function sync() {
		const now = performance.now();
		cancelAnimationFrame(frame);
		if (hoverStart !== undefined) {
			remaining += now - hoverStart;
			hoverStart = undefined;
		}
		const active = visible && !document.hidden && !reduced.matches;
		section.toggleAttribute("data-playing", active);
		if (reduced.matches) remaining = 0;
		if (!active || row.querySelector("a:focus-visible")) return;
		if (canHover.matches && row.querySelector("a:hover")) {
			hoverStart = now;
			return;
		}
		if (!remaining) return;

		const animation = row.getAnimations()[0];
		if (!animation) return;
		const missed = remaining;
		const duration = Math.max(250, missed / 8);
		const advance = (time: number) => {
			// Let CSS finish resuming before shifting the start time. Seeking while
			// play is pending would hold back the regular 40px/s during the burst.
			if (typeof animation.startTime !== "number") {
				if (animation.pending) frame = requestAnimationFrame(advance);
				return;
			}
			const progress = Math.min(1, Math.max(0, (time - now) / duration));
			const eased = progress * progress * (3 - 2 * progress);
			const next = missed * (1 - eased);
			animation.startTime -= remaining - next;
			remaining = next;
			if (remaining > 0) frame = requestAnimationFrame(advance);
		};
		frame = requestAnimationFrame(advance);
	}

	const observer = new IntersectionObserver(([entry]) => {
		visible = entry?.isIntersecting ?? false;
		sync();
	});
	observer.observe(section);
	const controller = new AbortController();
	const options = { signal: controller.signal };
	document.addEventListener("visibilitychange", sync, options);
	reduced.addEventListener("change", sync, options);
	canHover.addEventListener("change", sync, options);
	row.addEventListener("focusin", sync, options);
	row.addEventListener("focusout", sync, options);
	const pointerChanged = (event: PointerEvent) => {
		if (
			event.pointerType !== "touch" &&
			event.target instanceof HTMLAnchorElement
		)
			sync();
	};
	row.addEventListener("pointerover", pointerChanged, options);
	row.addEventListener("pointerout", pointerChanged, options);
	return () => {
		cancelAnimationFrame(frame);
		controller.abort();
		observer.disconnect();
	};
}

function LogoPlaceholder() {
	return (
		<span
			aria-hidden="true"
			className="grid size-9 shrink-0 place-items-center rounded-full border border-sage bg-sage/40 text-muted lg:size-12"
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinejoin="round"
				strokeLinecap="round"
				className="size-5 lg:size-7"
				aria-hidden="true"
			>
				<path d="M2 9 12 4l10 5H2Zm4 3v6m4-6v6m4-6v6m4-6v6M3 21h18" />
			</svg>
		</span>
	);
}

type UniversityStripProps = {
	locale?: Locale;
};

export default function UniversityStrip(_props: UniversityStripProps) {
	const { locale } = homeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const universitiesLabel = common.header.universities;
	const viewport = useRef<HTMLElement>(null);
	const track = useRef<HTMLDivElement>(null);
	const [copies, setCopies] = useState(0);

	useEffect(() => {
		const section = viewport.current;
		const row = track.current;
		const group = row?.firstElementChild;
		if (!section || !row || !group) return;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
		const measure = () => {
			const width = group.getBoundingClientRect().width;
			if (!width || reduced.matches) {
				setCopies(0);
				return;
			}
			// One complete set travels offscreen while the others fill the viewport.
			row.style.setProperty("--strip-distance", `${width}px`);
			row.style.setProperty("--strip-duration", `${width / pixelsPerSecond}s`);
			setCopies(Math.ceil(section.clientWidth / width));
		};
		const resize = new ResizeObserver(measure);
		resize.observe(section);
		resize.observe(group);
		reduced.addEventListener("change", measure);
		measure();

		const stopPlayback = watchPlayback(section, row, reduced);
		return () => {
			resize.disconnect();
			reduced.removeEventListener("change", measure);
			stopPlayback();
		};
	}, []);

	function revealFocusedLink(event: FocusEvent<HTMLAnchorElement>) {
		const link = event.currentTarget;
		const section = viewport.current;
		const animation = track.current?.getAnimations()[0];
		if (!section || !animation || !link.matches(":focus-visible")) return;
		const bounds = link.getBoundingClientRect();
		const viewportBounds = section.getBoundingClientRect();
		if (
			bounds.left >= viewportBounds.left + 8 &&
			bounds.right <= viewportBounds.right - 8
		)
			return;
		// Only the first set is tabbable. Seek to it if it has moved out of view.
		const offset = Math.max(
			0,
			link.offsetLeft - (section.clientWidth - link.offsetWidth) / 2,
		);
		animation.currentTime = (offset / pixelsPerSecond) * 1000;
	}

	const groups = Array.from({ length: copies + 1 }, (_, i) => i);
	return (
		<section
			ref={viewport}
			aria-label={universitiesLabel}
			className="university-strip py-6 lg:py-8"
			data-moving={copies > 0 || undefined}
		>
			<div
				ref={track}
				className="university-strip-track relative mx-auto flex w-max"
			>
				{groups.map((copy) => (
					<ul
						key={copy}
						aria-hidden={copy > 0 || undefined}
						className="flex shrink-0"
					>
						{universitiesData.map(({ slug, name, fullName }) => (
							<li
								key={slug}
								className="grid shrink-0 place-items-center px-6 sm:px-9 lg:px-12"
							>
								<Link
									to="/{-$locale}/universities/$uni"
									params={{
										locale: locale === "en" ? "en" : undefined,
										uni: slug,
									}}
									aria-label={`${name[locale]} · ${fullName[locale]}`}
									tabIndex={copy > 0 ? -1 : undefined}
									onFocus={revealFocusedLink}
									className="inline-flex min-h-14 items-center rounded-leaf text-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text lg:min-h-16"
								>
									<span className="pointer-events-none inline-flex items-center gap-2.5 font-display text-2xl leading-none font-semibold lg:gap-3 lg:text-4xl">
										<LogoPlaceholder />
										{name[locale]}
									</span>
								</Link>
							</li>
						))}
					</ul>
				))}
			</div>
		</section>
	);
}
