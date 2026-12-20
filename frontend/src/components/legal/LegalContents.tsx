import { useLocation, useNavigate } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { LegalSection } from "./LegalPageLayout";

function focusTarget(id: string) {
	const target = document.getElementById(id);
	target?.focus({ preventScroll: true });
	target?.scrollIntoView();
}

export function LegalAnchor({
	id,
	active,
	className,
	children,
}: {
	id: string;
	active?: boolean;
	className: string;
	children: ReactNode;
}) {
	const navigate = useNavigate();
	return (
		<a
			href={`#${id}`}
			aria-current={active ? "location" : undefined}
			className={className}
			onClick={(event) => {
				if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
					return;
				event.preventDefault();
				const disclosure = event.currentTarget.closest("details");
				if (disclosure) disclosure.open = false;
				if (window.location.hash === `#${id}`) focusTarget(id);
				else void navigate({ hash: id });
			}}
		>
			{children}
		</a>
	);
}

export default function LegalContents({
	label,
	sections,
}: {
	label: string;
	sections: LegalSection[];
}) {
	const hash = useLocation({ select: (location) => location.hash });
	const panel = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState(sections[0]?.id);

	useEffect(() => {
		if (hash !== "top" && !sections.some((section) => section.id === hash))
			return;
		// Let the router restore history first, then align the requested fragment.
		const frame = requestAnimationFrame(() => focusTarget(hash));
		return () => cancelAnimationFrame(frame);
	}, [hash, sections]);

	useEffect(() => {
		const headings = sections.flatMap(
			({ id }) => document.getElementById(id) ?? [],
		);
		const desktop = window.matchMedia("(min-width: 64rem)");
		const [first, ...rest] = headings;
		if (!first) return;
		let current = first;
		let reading = false;
		let wide = desktop.matches;
		const update = () => {
			// Reflow changes the position of every later section at the breakpoint.
			if (wide !== desktop.matches && reading) current.scrollIntoView();
			wide = desktop.matches;
			const line = wide ? 112 : 100;
			reading = first.getBoundingClientRect().top <= line;
			current = first;
			for (const heading of rest) {
				if (heading.getBoundingClientRect().top > line) break;
				current = heading;
			}
			// Short final sections may be unable to reach the top of the viewport.
			if (
				window.scrollY + window.innerHeight >=
				document.documentElement.scrollHeight - 1
			) {
				const requested = headings.find((h) => h.id === hash);
				current =
					requested && requested.getBoundingClientRect().top >= (wide ? 72 : 64)
						? requested
						: (headings.at(-1) ?? first);
			}
			setActive(current.id);
		};
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, [sections, hash]);

	useEffect(() => {
		const box = panel.current;
		if (!box) return;
		const reveal = () => {
			if (!box.clientHeight) return;
			if (active === sections[0]?.id) {
				box.scrollTop = 0;
				return;
			}
			const link = box.querySelector<HTMLElement>('[aria-current="location"]');
			if (!link) return;
			const top = link.offsetTop;
			const bottom = top + link.offsetHeight;
			if (top < box.scrollTop) box.scrollTop = top;
			else if (bottom > box.scrollTop + box.clientHeight)
				box.scrollTop = bottom - box.clientHeight;
		};
		reveal();
		window.addEventListener("resize", reveal);
		return () => window.removeEventListener("resize", reveal);
	}, [active, sections]);

	const links = (
		<ol className="mt-2">
			{sections.map(({ id, heading }, index) => (
				<li key={id}>
					<LegalAnchor
						id={id}
						active={active === id}
						className="flex min-h-11 items-center border-l-[3px] border-transparent py-2 pl-3 text-[15px] leading-snug text-muted hover:underline focus-visible:outline-2 focus-visible:outline-text aria-[current=location]:border-text aria-[current=location]:font-bold aria-[current=location]:text-text"
					>
						{`${index + 1}. ${heading}`}
					</LegalAnchor>
				</li>
			))}
		</ol>
	);
	const card = "rounded-campus border-[1.5px] border-sage bg-surface";
	return (
		<nav aria-label={label} className="min-w-0 lg:sticky lg:top-24">
			<details className={`p-4 lg:hidden ${card}`}>
				<summary className="min-h-11 cursor-pointer font-display text-xl leading-11 font-semibold focus-visible:outline-2 focus-visible:outline-text">
					{label}
				</summary>
				{links}
			</details>
			<div
				ref={panel}
				className={`relative hidden max-h-[calc(100dvh-7.5rem)] overflow-y-auto p-6 lg:block ${card}`}
			>
				<p className="font-display text-2xl font-semibold">{label}</p>
				{links}
			</div>
		</nav>
	);
}
