import { Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import BaseLayout from "../layouts/BaseLayout";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../lib/locale.ts";
import useRouteHeadingFocus from "../lib/useRouteHeadingFocus";
import Footer from "./footer/Footer";
import Header from "./header/Header";
import Container from "./ui/Container";

const fallbackCopy = {
	heading: "Page not found",
	body: "The page you are looking for doesn't exist or has been moved.",
	backLink: "Back to home",
};

type NotFoundCopy = Translations<"common">["common"]["notFound"];

export default function NotFound() {
	const { locale: localeParam } = useParams({ strict: false });
	const locale: Locale = localeParam === "en" ? "en" : "bs";
	const [copy, setCopy] = useState<NotFoundCopy>(fallbackCopy);
	const heading = useRouteHeadingFocus();

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["common"])
			.then((t) => {
				if (active) setCopy(t.common.notFound);
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load not-found translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-[98px] pb-11 lg:pt-[122px] lg:pb-24">
				<Container>
					<h1
						ref={heading}
						tabIndex={-1}
						className="font-display text-[40px] font-semibold leading-[47px] text-text lg:text-[64px] lg:leading-[75px]"
					>
						{copy.heading}
					</h1>
					<p className="mt-4 text-lg text-muted">{copy.body}</p>
					<div className="mt-8">
						<Link
							to="/{-$locale}"
							params={{ locale: locale === "en" ? "en" : undefined }}
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline"
						>
							{copy.backLink}
						</Link>
					</div>
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
