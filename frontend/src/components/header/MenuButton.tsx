import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import {
	localizeHref,
	MOBILE_NAV_DESTINATIONS,
} from "../../data/navigation.ts";
import type { Locale } from "../../lib/locale.ts";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";

const rootRoute = getRouteApi("__root__");

const rowClass =
	"flex min-h-11 w-full items-center rounded-leaf px-3 font-bold text-text no-underline hover:bg-alt focus-visible:outline-2 focus-visible:outline-text";

export default function MenuButton({
	onMenuClick,
	showAuth,
}: {
	locale: Locale;
	onMenuClick?: () => void;
	showAuth: boolean;
}) {
	const { locale: routeLocale, t: translations } = rootRoute.useLoaderData();
	const { common } = translations;
	const t = common.mobileNavigation;
	const header = common.header;
	const id = useId();
	const container = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const router = useRouter();

	useEffect(() => {
		if (!open) return;
		const closeOutside = (event: Event) => {
			if (
				event.target instanceof Node &&
				!container.current?.contains(event.target)
			)
				setOpen(false);
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			setOpen(false);
			trigger.current?.focus();
		};
		const desktop = window.matchMedia?.("(min-width: 64rem)");
		const onResize = () => {
			if (desktop?.matches) setOpen(false);
		};
		document.addEventListener("pointerdown", closeOutside);
		document.addEventListener("focusin", closeOutside);
		document.addEventListener("keydown", closeOnEscape);
		desktop?.addEventListener("change", onResize);
		const unsubscribe = router.subscribe("onBeforeNavigate", () =>
			setOpen(false),
		);
		return () => {
			document.removeEventListener("pointerdown", closeOutside);
			document.removeEventListener("focusin", closeOutside);
			document.removeEventListener("keydown", closeOnEscape);
			desktop?.removeEventListener("change", onResize);
			unsubscribe();
		};
	}, [open, router]);

	const closeForLink = (event: React.MouseEvent<HTMLAnchorElement>) => {
		if (
			event.metaKey ||
			event.ctrlKey ||
			event.altKey ||
			event.shiftKey ||
			event.button !== 0
		)
			return;
		setOpen(false);
		if (event.currentTarget.pathname === window.location.pathname)
			document
				.querySelector<HTMLElement>("main h1")
				?.focus({ preventScroll: true });
	};

	return (
		<div ref={container} className="relative lg:hidden">
			<IconButton
				ref={trigger}
				aria-label={header.menu}
				aria-controls={id}
				aria-expanded={open}
				variant="alt"
				onClick={() => {
					trigger.current?.focus();
					setOpen((prev) => !prev);
					onMenuClick?.();
				}}
			>
				<Icon name="mobile-menu" className="size-6" />
			</IconButton>
			<div
				id={id}
				hidden={!open}
				className="absolute top-full right-0 mt-3 max-h-[calc(100dvh-5rem)] w-67 max-w-[calc(100vw-2.5rem)] overflow-y-auto overscroll-contain rounded-campus border-[1.5px] border-sage bg-surface p-2 text-text shadow-lg"
			>
				<nav aria-label={header.primaryNavLabel}>
					<ul className="grid gap-0.5">
						{MOBILE_NAV_DESTINATIONS.map((key) => (
							<li key={key}>
								<Link
									to={localizeHref(`/${key}`, routeLocale)}
									onClick={closeForLink}
									className={rowClass}
								>
									{t.destinations[key]}
								</Link>
							</li>
						))}
					</ul>
					{showAuth && (
						<div className="mt-2 grid gap-1.5 border-t border-sage pt-2">
							<Link
								to={localizeHref("/login", routeLocale)}
								onClick={closeForLink}
								className="flex min-h-11 w-full items-center justify-center rounded-leaf border-2 border-transparent px-3 font-bold text-text no-underline hover:bg-alt focus-visible:outline-2 focus-visible:outline-text"
							>
								{t.destinations.login}
							</Link>
							<Link
								to={localizeHref("/signup", routeLocale)}
								onClick={closeForLink}
								className="flex min-h-11 w-full items-center justify-center rounded-leaf border-2 border-transparent bg-alt px-3 font-bold text-text no-underline transition-[filter,background-color,border-color] duration-200 hover:border-text hover:bg-transparent hover:brightness-95 focus-visible:outline-2 focus-visible:outline-text"
							>
								{t.destinations.signup}
							</Link>
						</div>
					)}
				</nav>
			</div>
		</div>
	);
}
