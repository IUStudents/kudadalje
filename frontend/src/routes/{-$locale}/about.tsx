import { createFileRoute } from "@tanstack/react-router";
import Footer from "../../components/footer/Footer.tsx";
import Header from "../../components/header/Header.tsx";
import Container from "../../components/ui/Container.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import { getTranslations } from "../../lib/locale.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus.ts";

export const Route = createFileRoute("/{-$locale}/about")({
	component: About,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["about"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.about.title} · KudaDalje.info` }]
			: [],
	}),
});

function About() {
	const { locale, t } = Route.useLoaderData();
	const { title, body } = t.about;
	const heading = useRouteHeadingFocus();

	return (
		<BaseLayout>
			<Header locale={locale} />
			<section
				aria-labelledby="about-title"
				className="academic-pattern-page lg:px-5"
			>
				<Container className="flex min-h-dvh flex-col items-center justify-center gap-7.25 pt-16 pb-8.5 text-center lg:grid lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-12 lg:px-0 lg:pt-18 lg:pb-8.5 lg:text-left">
					<div className="lg:pt-0">
						<h1
							id="about-title"
							ref={heading}
							tabIndex={-1}
							className="font-display text-[38px] leading-[1.16] font-semibold text-text lg:text-[64px]"
						>
							{title}
						</h1>
						<p className="mt-5 text-[17px] leading-[1.55] text-muted lg:mt-7.25 lg:text-xl lg:leading-[1.55]">
							{body}
						</p>
					</div>
					<div className="w-full max-w-120 lg:mx-auto">
						<div className="in-[.dark]:hidden">
							<Icon
								name="book-light"
								width="480"
								height="300"
								className="aspect-8/5 w-full"
							/>
						</div>
						<div className="hidden in-[.dark]:block">
							<Icon
								name="book-dark"
								width="480"
								height="300"
								className="aspect-8/5 w-full"
							/>
						</div>
					</div>
				</Container>
			</section>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
