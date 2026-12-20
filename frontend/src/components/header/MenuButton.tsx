import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { localizeHref } from "../../data/navigation.ts";
import type { Locale } from "../../lib/locale.ts";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";
import Logo from "./Logo";

const destinations = [
	"about",
	"universities",
	"compare",
	"contact",
	"quiz",
] as const;
const accountDestinations = ["login", "signup"] as const;
const rootRoute = getRouteApi("__root__");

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
	const dialog = useRef<HTMLDialogElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const closeButton = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const router = useRouter();

	useEffect(() => {
		if (!open) return;
		const panel = dialog.current;
		const root = document.documentElement;
		const previousOverflow = root.style.overflow;
		root.style.overflow = "hidden";
		const close = () => panel?.close();
		const desktop = window.matchMedia("(min-width: 64rem)");
		const onResize = () => {
			if (desktop.matches) close();
		};
		const dismissOutside = (event: MouseEvent) => {
			if (
				event.target === panel &&
				panel &&
				event.clientY >= panel.getBoundingClientRect().bottom
			)
				close();
		};
		desktop.addEventListener("change", onResize);
		panel?.addEventListener("click", dismissOutside);
		const unsubscribe = router.subscribe("onBeforeNavigate", close);
		return () => {
			root.style.overflow = previousOverflow;
			desktop.removeEventListener("change", onResize);
			panel?.removeEventListener("click", dismissOutside);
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
		dialog.current?.close();
		if (event.currentTarget.pathname === window.location.pathname)
			document
				.querySelector<HTMLElement>("main h1")
				?.focus({ preventScroll: true });
	};
	return (
		<>
			<IconButton
				ref={trigger}
				aria-label={header.menu}
				aria-controls={id}
				aria-expanded={open}
				aria-haspopup="dialog"
				variant="alt"
				className="lg:hidden"
				onClick={() => {
					trigger.current?.focus();
					dialog.current?.showModal();
					closeButton.current?.focus();
					setOpen(true);
					onMenuClick?.();
				}}
			>
				<Icon name="mobile-menu" className="size-6" />
			</IconButton>
			<dialog
				id={id}
				ref={dialog}
				aria-label={header.primaryNavLabel}
				onClose={() => setOpen(false)}
				className="visible fixed inset-x-0 top-0 bottom-auto m-0 max-h-dvh w-full max-w-none overflow-y-auto overscroll-contain bg-transparent text-text backdrop:bg-menu-backdrop backdrop:backdrop-blur-lg"
			>
				<div className="flex h-16 items-center justify-between px-5">
					<Logo onClick={closeForLink} />
					<IconButton
						ref={closeButton}
						aria-label={t.close}
						onClick={() => dialog.current?.close()}
					>
						<Icon name="close" className="size-7" />
					</IconButton>
				</div>
				<nav aria-label={header.primaryNavLabel} className="pt-4.5 pb-11">
					<ul className="grid gap-1.75">
						{destinations.map((key) => (
							<li key={key}>
								<Link
									to={localizeHref(`/${key}`, routeLocale)}
									onClick={closeForLink}
									className="flex min-h-12.5 items-center justify-center text-base font-bold hover:underline focus-visible:-outline-offset-2"
								>
									{t.destinations[key]}
								</Link>
							</li>
						))}
					</ul>
					{showAuth && (
						<div className="mx-auto mt-13.25 grid w-50 gap-1.25">
							{accountDestinations.map((key) => (
								<Link
									key={key}
									to={localizeHref(`/${key}`, routeLocale)}
									onClick={closeForLink}
									className={`flex min-h-13 items-center justify-center rounded-leaf border-2 text-base font-bold uppercase hover:underline ${key === "login" ? "border-btn-primary-border bg-btn-primary-bg text-btn-primary-text" : "border-btn-primary-bg text-text"}`}
								>
									{t.destinations[key]}
								</Link>
							))}
						</div>
					)}
				</nav>
			</dialog>
		</>
	);
}
