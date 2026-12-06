import { useState } from "react";
import {
	authHrefs,
	getHeaderActions,
	getPrimaryNav,
} from "../../data/navigation";
import type { Locale } from "../../lib/i18n";
import { getTheme, toggleTheme } from "../../lib/theme";
import IconAccount from "../icons/IconAccount";
import IconMoon from "../icons/IconMoon";
import IconSearch from "../icons/IconSearch";
import IconSun from "../icons/IconSun";
import Container from "../ui/Container";
import IconButton from "../ui/IconButton";
import Logo from "./Logo";
import MenuButton from "./MenuButton";

type HeaderProps = {
	locale?: Locale;
	onMenuClick?: () => void;
	onAccountClick?: () => void;
	onSearchClick?: () => void;
	className?: string;
};

/**
 * Fixed header — 64px on mobile, 72px from `lg`. Flat: 1px sage bottom border,
 * no shadow (design Q4). Navigation lives inline on desktop and in the menu
 * drawer on mobile.
 */
export default function Header({
	locale = "en",
	onMenuClick = () => {},
	onAccountClick = () => {},
	onSearchClick = () => {},
	className = "",
}: HeaderProps) {
	const t = getHeaderActions(locale);
	const nav = getPrimaryNav(locale);
	const [theme, setTheme] = useState(getTheme);

	const isDark = theme === "dark";
	const themeButton = (
		<IconButton
			aria-label={t.theme}
			aria-pressed={isDark}
			variant="alt"
			onClick={() => setTheme(toggleTheme())}
		>
			{isDark ? (
				<IconSun className="size-6" />
			) : (
				<IconMoon className="size-6" />
			)}
		</IconButton>
	);

	return (
		<header
			className={`has-[dialog[open]]:[&>div]:invisible fixed inset-x-0 top-0 z-50 w-full border-b border-sage bg-bg ${className}`}
		>
			<Container className="flex h-16 items-center justify-between lg:h-18">
				<Logo href="/" />

				<nav aria-label={t.primaryNavLabel} className="hidden lg:block">
					<ul className="flex items-center gap-2.5">
						{nav.map((link) => (
							<li key={link.href}>
								<a
									href={link.href}
									className="flex h-11 items-center rounded-lg px-3 font-sans text-[15px] leading-normal font-bold text-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
								>
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</nav>

				<div className="flex items-center gap-2">
					{themeButton}
					<div className="hidden items-center gap-2 lg:flex">
						<IconButton
							aria-label={t.search}
							variant="alt"
							onClick={onSearchClick}
						>
							<IconSearch className="size-6" />
						</IconButton>
						<a
							href={authHrefs.login}
							className="flex h-11 items-center justify-center rounded-lg px-4 font-sans text-[15px] leading-normal font-bold text-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							{t.login}
						</a>
						<a
							href={authHrefs.signup}
							className="flex h-11 items-center justify-center rounded-lg bg-alt px-4 font-sans text-[15px] leading-normal font-bold text-text no-underline transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							{t.signup}
						</a>
					</div>

					<div className="flex items-center gap-2 lg:hidden">
						<IconButton
							aria-label={t.account}
							variant="alt"
							onClick={onAccountClick}
						>
							<IconAccount className="size-6" />
						</IconButton>
						<MenuButton locale={locale} onMenuClick={onMenuClick} />
					</div>
				</div>
			</Container>
		</header>
	);
}
