import { getRouteApi, Link } from "@tanstack/react-router";
import { localizeHref } from "../../data/navigation";
import type { Locale } from "../../lib/locale";
import { useOpenCookiePreferences } from "../cookies/CookiePreferences";
import Logo from "../header/Logo";
import Container from "../ui/Container";

const rootRoute = getRouteApi("__root__");

const footerLinkStyle =
	"inline-flex min-h-11 min-w-11 items-center font-sans text-[15px] leading-normal font-bold text-on-inverse no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-inverse lg:font-normal lg:text-footer-text";

const legalStyle =
	"inline-flex min-h-11 min-w-11 items-center font-sans text-[10px] leading-normal text-footer-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-inverse lg:text-[13px] cursor-pointer";

type FooterProps = {
	locale?: Locale;
};

type FooterLink = {
	label: string;
	href: string;
};

function FooterColumn({
	title,
	links,
	id,
	locale,
}: {
	title: string;
	links: FooterLink[];
	id: string;
	locale: "en" | "bs";
}) {
	return (
		<nav aria-labelledby={id} className="flex flex-col gap-3">
			<h2
				id={id}
				className="font-sans text-[15px] leading-normal font-bold text-footer-text"
			>
				{title}
			</h2>
			<ul className="flex flex-col">
				{links.map(({ href, label }) => (
					<li key={href + label}>
						<a href={localizeHref(href, locale)} className={footerLinkStyle}>
							{label}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}

export default function Footer(_props: FooterProps) {
	const { locale, t: translations } = rootRoute.useLoaderData();
	const { common } = translations;
	const t = common.footer;
	const openPreferences = useOpenCookiePreferences();

	return (
		<footer className="relative bg-footer-bg py-8 z-20 shadow-section-top">
			<Container className="flex flex-col gap-8 lg:pt-6 lg:pb-0">
				<div className="flex flex-col gap-8 lg:flex-row lg:justify-between">
					<div className="flex max-w-90 flex-col gap-3">
						<Logo tone="inverted" />
						<p className="font-sans text-[15px] leading-normal text-on-inverse-muted">
							{t.tagline}
						</p>
					</div>
					<div className="flex gap-16">
						<FooterColumn
							id="footer-explore"
							title={t.exploreTitle}
							links={t.explore}
							locale={locale}
						/>
						<FooterColumn
							id="footer-community"
							title={t.communityTitle}
							links={t.community}
							locale={locale}
						/>
					</div>
				</div>

				<div className="flex flex-col gap-3 border-t border-footer-text/30 pt-4 lg:flex-row lg:items-center lg:justify-between">
					<p className="font-sans text-[13px] leading-normal text-footer-text">
						<span className="lg:hidden">{t.copyrightLong}</span>
						<span className="hidden lg:inline">{t.copyright}</span>
					</p>
					<ul className="flex flex-wrap gap-4">
						{t.legal.map((link) => (
							<li key={link.href}>
								{link.href === "/cookies" ? (
									<button
										type="button"
										aria-haspopup="dialog"
										onClick={openPreferences}
										className={legalStyle}
									>
										{link.label}
									</button>
								) : (
									<Link
										to={localizeHref(link.href, locale)}
										className={legalStyle}
									>
										{link.label}
									</Link>
								)}
							</li>
						))}
					</ul>
				</div>
			</Container>
		</footer>
	);
}
