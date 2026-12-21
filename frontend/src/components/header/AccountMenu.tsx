import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import Avatar from "../profile/Avatar";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";

const localeRoute = getRouteApi("/{-$locale}");

const rowClass =
	"flex min-h-11 w-full items-center gap-3 rounded-leaf px-3 font-bold hover:bg-alt focus-visible:outline-2 focus-visible:outline-text";

export default function AccountMenu({
	viewer,
	onAccountClick,
}: {
	locale: Locale;
	viewer: PublicProfile;
	onAccountClick?: () => void;
}) {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const [translations, setTranslations] = useState<{
		locale: Locale;
		profile: Translations<"profile">["profile"];
	} | null>(null);
	const { logout } = useDemoSession();
	const navigate = useNavigate();
	const id = useId();
	const container = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const name = `${viewer.firstName} ${viewer.lastName}`;

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile"])
			.then(({ profile }) => {
				if (active) setTranslations({ locale, profile: profile });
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
		return () => {
			document.removeEventListener("pointerdown", closeOutside);
			document.removeEventListener("focusin", closeOutside);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [open]);

	if (translations?.locale !== locale) return null;
	const { profile } = translations;

	return (
		<div ref={container} className="relative">
			<IconButton
				ref={trigger}
				aria-label={`${common.header.account}, ${name}, ${profile.roles[viewer.role]}`}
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
				className="absolute top-full -right-13 mt-3 max-h-[calc(100dvh-5rem)] w-67 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-campus border-[1.5px] border-sage bg-surface p-2 text-text shadow-lg lg:right-0"
			>
				<div className="mb-2 flex items-center gap-3 border-b border-sage px-3 pt-2 pb-4">
					<Avatar profile={viewer} />
					<div className="min-w-0 wrap-anywhere">
						<p className="font-bold">{name}</p>
						<p className="text-sm text-muted">@{viewer.username}</p>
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
				<button
					type="button"
					className={`${rowClass} cursor-pointer text-muted`}
					onClick={() => {
						logout();
						void navigate({
							to: "/{-$locale}/login",
							params: (prev) => ({ ...prev }),
							replace: true,
						});
					}}
				>
					<Icon name="logout" className="size-5" />
					{profile.logOut}
				</button>
			</div>
		</div>
	);
}
