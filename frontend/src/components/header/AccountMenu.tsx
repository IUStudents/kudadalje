import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import {
	localizeHref,
	MOBILE_NAV_DESTINATIONS,
} from "../../data/navigation.ts";
import type { AuthUser } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import Avatar from "../profile/Avatar";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";

const rootRoute = getRouteApi("__root__");

const rowClass =
	"flex min-h-11 w-full items-center gap-3 rounded-leaf px-3 font-bold hover:bg-alt focus-visible:outline-2 focus-visible:outline-text";

export default function AccountMenu({
	viewer,
	onAccountClick,
}: {
	viewer: AuthUser;
	onAccountClick?: () => void;
}) {
	const {
		locale,
		t: { common },
	} = rootRoute.useLoaderData();
	const [translations, setTranslations] = useState<{
		locale: Locale;
		profile: Translations<"profile">["profile"];
	} | null>(null);
	const { logout, loggingOut, logoutError } = useAuth();
	const id = useId();
	const container = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const router = useRouter();
	const name = `${viewer.firstName} ${viewer.lastName}`;

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile"])
			.then(({ profile }) => {
				if (active) setTranslations({ locale, profile });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load account menu translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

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
		document.addEventListener("pointerdown", closeOutside);
		document.addEventListener("focusin", closeOutside);
		document.addEventListener("keydown", closeOnEscape);
		const unsubscribe = router.subscribe("onBeforeNavigate", () =>
			setOpen(false),
		);
		return () => {
			document.removeEventListener("pointerdown", closeOutside);
			document.removeEventListener("focusin", closeOutside);
			document.removeEventListener("keydown", closeOnEscape);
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

	if (translations?.locale !== locale)
		return <span className="size-11 shrink-0" />;
	const { profile } = translations;

	return (
		<div ref={container} className="relative">
			<IconButton
				ref={trigger}
				aria-label={`${common.header.account}, ${name}, ${profile.dashboard.roles[viewer.role]}`}
				aria-controls={id}
				aria-expanded={open}
				onClick={() => {
					trigger.current?.focus();
					setOpen(!open);
					onAccountClick?.();
				}}
			>
				<Avatar profile={viewer} />
			</IconButton>
			<div
				id={id}
				hidden={!open}
				className="absolute top-full right-0 mt-3 max-h-[calc(100dvh-5rem)] w-67 max-w-[calc(100vw-2.5rem)] overflow-y-auto overscroll-contain rounded-campus border-[1.5px] border-sage bg-surface p-2 text-text shadow-lg"
			>
				<div className="mb-2 flex items-center gap-3 border-b border-sage px-3 pt-2 pb-4">
					<Avatar profile={viewer} />
					<div className="min-w-0 wrap-anywhere">
						<p className="font-bold">{name}</p>
						<p className="text-sm text-muted">@{viewer.username}</p>
						<p className="text-sm">{profile.dashboard.roles[viewer.role]}</p>
					</div>
				</div>
				<Link
					to="/{-$locale}/dashboard"
					params={(prev) => ({ ...prev })}
					className={rowClass}
					onClick={() => {
						setOpen(false);
						trigger.current?.focus();
					}}
				>
					<Icon name="user-v1" className="size-5" />
					{profile.mine}
				</Link>
				<Link
					to="/{-$locale}/settings"
					params={(prev) => ({ ...prev })}
					className={rowClass}
					onClick={() => {
						setOpen(false);
						trigger.current?.focus();
					}}
				>
					<Icon name="settings" className="size-5" />
					{profile.settings}
				</Link>
				<nav
					aria-label={common.header.primaryNavLabel}
					className="my-2 border-y border-sage py-2 lg:hidden"
				>
					<ul className="grid gap-0.5">
						{MOBILE_NAV_DESTINATIONS.map((key) => (
							<li key={key}>
								<Link
									to={localizeHref(`/${key}`, locale)}
									className={rowClass}
									onClick={closeForLink}
								>
									{common.mobileNavigation.destinations[key]}
								</Link>
							</li>
						))}
					</ul>
				</nav>
				{logoutError && (
					<p role="alert" className="px-3 py-2 text-sm text-danger">
						{profile.dashboard.logoutError}
					</p>
				)}
				<button
					type="button"
					className={`${rowClass} cursor-pointer text-muted disabled:opacity-60`}
					disabled={loggingOut}
					onClick={() => void logout()}
				>
					<Icon name="logout" className="size-5" />
					{profile.logOut}
				</button>
			</div>
		</div>
	);
}
