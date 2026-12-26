import { useRouter } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import type { Locale, Translations } from "../../lib/locale";
import { useCatalogSearch } from "../search/useCatalogSearch";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";
import SearchPill from "../ui/SearchPill";

export default function HeaderSearch({
	common,
	locale,
}: Translations<"common"> & { locale: Locale }) {
	const [open, setOpen] = useState(false);
	const [compact, setCompact] = useState(false);
	const trigger = useRef<HTMLButtonElement>(null);
	const control = useRef<HTMLDivElement>(null);
	const id = useId();
	const router = useRouter();
	const search = useCatalogSearch(locale);

	useEffect(() => {
		const element = control.current;
		if (!open || !element) return;

		const close = () => {
			setOpen(false);
			search.clear();
		};
		const closeAndFocusTrigger = () => {
			setOpen(false);
			search.clear();
			trigger.current?.focus({ preventScroll: true });
		};
		const isInside = (event: Event) => {
			const path =
				typeof event.composedPath === "function" ? event.composedPath() : [];
			return (
				path.includes(element) ||
				(event.target instanceof Node && element.contains(event.target))
			);
		};
		const closeOutside = (event: Event) => {
			if (!isInside(event)) close();
		};
		const observer = new ResizeObserver(([entry]) => {
			if (!entry) return;
			if (!entry.contentRect.width) closeAndFocusTrigger();
			else setCompact(entry.contentRect.width < 280);
		});
		observer.observe(element);
		document.addEventListener("click", closeOutside);
		document.addEventListener("focusin", closeOutside);
		const unsubscribe = router.subscribe("onBeforeNavigate", close);
		return () => {
			observer.disconnect();
			document.removeEventListener("click", closeOutside);
			document.removeEventListener("focusin", closeOutside);
			unsubscribe();
		};
	}, [open, router, search.clear]);

	function dismiss() {
		setOpen(false);
		search.clear();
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
					onClick={() => {
						if (open) dismiss();
						else setOpen(true);
					}}
					className="absolute top-1/2 left-0 z-10 -translate-y-1/2 motion-reduce:transition-none"
				>
					<Icon
						name="search"
						className={`size-6 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-in-out ${open ? "translate-x-1.5 text-muted" : "hover:scale-105 active:scale-95"}`}
					/>
				</IconButton>
				<div id={id}>
					<SearchPill
						locale={locale}
						search={search}
						expanded={open}
						onDismiss={dismiss}
						placeholder={
							compact ? common.header.search : common.searchPlaceholder
						}
						label={common.searchPlaceholder}
						clearLabel={common.clearSearch}
						copy={common.catalogSearch}
						onSelection={dismiss}
					/>
				</div>
			</div>
		</div>
	);
}
