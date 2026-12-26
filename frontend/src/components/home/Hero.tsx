import { getRouteApi } from "@tanstack/react-router";
import { heroHrefs } from "../../data/hero";
import { localizeHref } from "../../data/navigation.ts";
import type { Locale } from "../../lib/locale.ts";
import { useCatalogSearch } from "../search/useCatalogSearch";
import Button from "../ui/Button";
import Container from "../ui/Container";
import SearchPill from "../ui/SearchPill";

import HeroPattern from "./HeroPattern";

const rootRoute = getRouteApi("__root__");
const homeRoute = getRouteApi("/{-$locale}/");

type HeroProps = {
	locale?: Locale;
};

/**
 * Responsive hero — single column and centred below `lg`, two columns
 * (text block / CTAs column) from `lg` up. Copy comes from translations.
 */
export default function Hero(_props: HeroProps) {
	const { locale } = homeRoute.useRouteContext();
	const { t } = homeRoute.useLoaderData();
	const hero = t.home.hero;
	const { common } = rootRoute.useLoaderData().t;
	const search = useCatalogSearch(locale);

	return (
		<section
			aria-labelledby="hero-heading"
			className="relative isolate max-lg:flex max-lg:min-h-dvh max-lg:flex-col max-lg:justify-center"
		>
			<HeroPattern />
			<Container className="py-20 lg:grid lg:h-dvh lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-18">
				<div>
					<h1
						id="hero-heading"
						tabIndex={-1}
						className="text-center font-display text-[34px] leading-[1.18] font-semibold text-text lg:max-w-200 lg:text-left lg:text-[56px] lg:leading-[1.107]"
						style={{ fontVariationSettings: "'SOFT' 0, 'WONK' 1" }}
					>
						{hero.title}
					</h1>
					<p className="mx-auto mt-5 max-w-67.5 text-center font-sans text-[14px] leading-[1.57] text-muted lg:mx-0 lg:mt-6 lg:max-w-84 lg:text-left lg:text-[18px] lg:leading-[1.4]">
						{hero.body}
					</p>
				</div>

				<div className="mx-auto mt-7.25 flex w-full max-w-150 flex-col gap-3 lg:mx-0 lg:mt-0 lg:max-w-none lg:gap-3">
					<SearchPill
						locale={locale}
						search={search}
						placeholder={common.searchPlaceholder}
						clearLabel={common.clearSearch}
						copy={common.catalogSearch}
					/>
					<Button
						variant="primary-dark"
						href={localizeHref(heroHrefs.primary, locale)}
					>
						{hero.primaryCta}
					</Button>
					<Button
						variant="sage"
						href={localizeHref(heroHrefs.secondary, locale)}
					>
						{hero.secondaryCta}
					</Button>
				</div>
			</Container>
			<div
				className="absolute inset-x-0 bottom-0 h-0.5 bg-text lg:hidden"
				aria-hidden="true"
			/>
		</section>
	);
}
