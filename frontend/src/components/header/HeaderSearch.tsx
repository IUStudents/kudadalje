import { useRouter } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import type { Translations } from "../../lib/locale";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";
import SearchPill from "../ui/SearchPill";

export default function HeaderSearch({ common }: Translations<"common">) {
	const [open, setOpen] = useState(false);
	const [compact, setCompact] = useState(false);
	const trigger = useRef<HTMLButtonElement>(null);
	const control = useRef<HTMLDivElement>(null);
	const id = useId();
	const router = useRouter();

	useEffect(() => {
		const element = control.current;
		if (!open || !element) return;

		const close = () => setOpen(false);
		const dismissOutside = (event: Event) => {
			if (event.target instanceof Node && !element.contains(event.target))
				close();
		};
		// Wait for pointer clicks to land before the navigation links slide back.
		const focusOutside = (event: FocusEvent) => {
			if (
				event.target instanceof Element &&
				event.target.matches(":focus-visible")
			)
				dismissOutside(event);
		};
		const observer = new ResizeObserver(([entry]) => {
			if (!entry) return;
			if (!entry.contentRect.width) close();
			else setCompact(entry.contentRect.width < 280);
		});
		observer.observe(element);
		const unsubscribe = router.subscribe("onBeforeNavigate", close);
		document.addEventListener("click", dismissOutside, true);
		document.addEventListener("focusin", focusOutside);
		return () => {
			observer.disconnect();
			unsubscribe();
			document.removeEventListener("click", dismissOutside, true);
			document.removeEventListener("focusin", focusOutside);
		};
	}, [open, router]);

	function dismiss() {
		setOpen(false);
		trigger.current?.focus({ preventScroll: true });
	}

	return (
		<div className="header-search hidden lg:flex" data-expanded={open}>
			<div ref={control} className="header-search-control">
				<IconButton
					ref={trigger}
					aria-label={common.header.search}
					aria-controls={id}
					aria-expanded={open}
					onClick={() => setOpen(!open)}
					className="absolute top-1/2 left-0 z-10 -translate-y-1/2 motion-reduce:transition-none"
				>
					<Icon
						name="search"
						className={`size-6 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-in-out ${open ? "translate-x-1.5 text-muted" : "hover:scale-105 active:scale-95"}`}
					/>
				</IconButton>
				<div id={id}>
					<SearchPill
						expanded={open}
						onDismiss={dismiss}
						placeholder={
							compact ? common.header.search : common.searchPlaceholder
						}
						label={common.searchPlaceholder}
						clearLabel={common.clearSearch}
					/>
				</div>
			</div>
		</div>
	);
}
