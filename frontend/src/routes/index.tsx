import { createFileRoute } from "@tanstack/react-router";
import Footer from "../components/footer/Footer.tsx";
import Header from "../components/header/Header.tsx";
import BetaFeedback from "../components/home/BetaFeedback";
import Hero from "../components/home/Hero";
import HowItWorks from "../components/home/HowItWorks";
import PopularPrograms from "../components/home/PopularPrograms";
import UniversityStrip from "../components/home/UniversityStrip";
import Container from "../components/ui/Container";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale, getTranslations } from "../lib/i18n";

export const Route = createFileRoute("/")({
	component: Index,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).about.title} · KudaDalje.info`,
			},
		],
	}),
});

function Index() {
	const locale = defaultLocale;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="lg:pt-18">
				<Hero locale={locale} />
				<PopularPrograms locale={locale} />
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
