import { getRouteApi, Link } from "@tanstack/react-router";
import { getAuthHrefs, getPrimaryNav } from "../../data/navigation";
import { useAuth } from "../../lib/auth";
import type { Locale } from "../../lib/locale.ts";
import { useTheme } from "../../lib/theme";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";
import AccountMenu from "./AccountMenu";
import Logo from "./Logo";
import MenuButton from "./MenuButton";

type HeaderProps = {
	locale?: Locale;
	onMenuClick?: () => void;
	onAccountClick?: () => void;
	showSearch?: boolean;
	onSearchClick?: () => void;
	className?: string;
};

const rootRoute = getRouteApi("__root__");

/** Fixed header, 64px on mobile and 72px from `lg`. */
export default function Header({
	onMenuClick = () => {},
	onAccountClick,
	showSearch = true,
	onSearchClick = () => {},
	className = "",
}: HeaderProps) {
	const { locale, t: translations } = rootRoute.useLoaderData();
	const t = translations.common.header;
	const nav = getPrimaryNav(locale, t);
	const authHrefs = getAuthHrefs(locale);
	const { user, status, refreshSession } = useAuth();
	const [theme, toggleTheme] = useTheme();

	const isDark = theme === "dark";
	const themeButton = (
		<IconButton
			aria-label={t.theme}
			aria-pressed={isDark}
			variant="plain"
			onClick={toggleTheme}
		>
			{isDark ? (
				<Icon
					name="sun"
					className="size-6 transition-transform lg:hover:scale-105 duration-300 ease-in active:scale-95"
				/>
			) : (
				<Icon
					name="moon"
					className="size-6 transition-transform lg:hover:scale-105 duration-300 ease-in-out active:scale-95"
				/>
			)}
		</IconButton>
	);

	return (
		<header
			className={`has-[dialog[open]]:[&>div]:invisible fixed inset-x-0 top-0 z-50 w-full border-text/50 shadow-section-bottom bg-bg ${className}`}
		>
			<Container className="flex h-16 items-center justify-between lg:h-18">
				<Logo />

				<nav aria-label={t.primaryNavLabel} className="hidden lg:block">
					<ul className="flex items-center gap-2.5">
						{nav.map((link) => (
							<li key={link.href}>
								<Link
									to={link.href}
									className="flex h-11 items-center rounded-lg px-3 font-sans text-[15px] leading-normal font-bold text-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
								>
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<div className="flex items-center gap-2">
					{showSearch && (
						<div className="hidden items-center gap-2 lg:flex">
							<IconButton
								aria-label={t.search}
								variant="plain"
								onClick={onSearchClick}
							>
								<Icon
									name="search"
									className="size-6 lg:transition-transform lg:hover:scale-105 lg:duration-300 ease-in active:scale-95"
								/>
							</IconButton>
						</div>
					)}
					{themeButton}
					{user ? (
						<AccountMenu
							key={user.id}
							viewer={user}
							onAccountClick={onAccountClick}
						/>
					) : status === "guest" ? (
						<div className="hidden items-center gap-2 lg:flex">
							<Link
								to={authHrefs.login}
								className="flex h-11 items-center justify-center rounded-lg px-4 font-sans text-[15px] leading-normal font-bold text-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
							>
								{t.login}
							</Link>
							<Link
								to={authHrefs.signup}
								className="border-2 border-transparent flex h-11 items-center justify-center rounded-lg bg-alt hover:bg-transparent hover:border-text hover:transition duration-300 ease-in-out px-4 font-sans text-[15px] leading-normal font-bold text-text no-underline transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
							>
								{t.signup}
							</Link>
						</div>
					) : status === "error" ? (
						<button
							type="button"
							title={t.sessionError}
							aria-label={t.retrySession}
							onClick={() => void refreshSession()}
							className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-sm font-bold text-danger hover:bg-alt focus-visible:outline-2"
						>
							<span aria-hidden="true">↻</span>
							<span className="hidden sm:inline">{t.retry}</span>
						</button>
					) : (
						<span className="size-11 shrink-0" role="status">
							<span className="sr-only">{t.checking}</span>
						</span>
					)}

					<MenuButton
						locale={locale}
						onMenuClick={onMenuClick}
						showAuth={status === "guest"}
					/>
				</div>
			</Container>
		</header>
	);
}
