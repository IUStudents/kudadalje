import { Link } from "@tanstack/react-router";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale, getTranslations } from "../lib/i18n";
import useRouteHeadingFocus from "../lib/useRouteHeadingFocus";
import Footer from "./footer/Footer";
import Header from "./header/Header";
import Container from "./ui/Container";

export default function NotFound() {
	const t = getTranslations(defaultLocale);
	const copy = t.notFound;
	const heading = useRouteHeadingFocus();

	return (
		<BaseLayout>
			<Header locale={defaultLocale} />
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
							to="/"
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline"
						>
							{copy.backLink}
						</Link>
					</div>
				</Container>
			</main>
			<Footer locale={defaultLocale} />
		</BaseLayout>
	);
}
