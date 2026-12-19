import { createFileRoute } from "@tanstack/react-router";
import Footer from "../../components/footer/Footer.tsx";
import Header from "../../components/header/Header.tsx";
import BetaFeedback from "../../components/home/BetaFeedback.tsx";
import Hero from "../../components/home/Hero.tsx";
import HowItWorks from "../../components/home/HowItWorks.tsx";
import PopularPrograms from "../../components/home/PopularPrograms.tsx";
import UniversityStrip from "../../components/home/UniversityStrip.tsx";
import Container from "../../components/ui/Container.tsx";
import { getPopularPrograms } from "../../data/popularPrograms";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import { getTranslations } from "../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/")({
	component: Index,
	loader: async ({ context }) => ({
		locale: context.locale,
		programs: getPopularPrograms(context.locale),
		t: await getTranslations(context.locale, ["home"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.home.title} · KudaDalje.info` }]
			: [],
	}),
});

function Index() {
	const { locale } = Route.useLoaderData();

	return (
		<BaseLayout>
			<Header locale={locale} showSearch={false} />
			<main className="lg:pt-18">
				<Hero locale={locale} />
				<PopularPrograms />
				<Container>
					<UniversityStrip locale={locale} />
				</Container>
				<HowItWorks locale={locale} />
				<BetaFeedback locale={locale} />
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
