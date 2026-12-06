import { createFileRoute } from "@tanstack/react-router";
import BetaFeedback from "../components/home/BetaFeedback";
import ComparisonPreview from "../components/home/ComparisonPreview";
import Hero from "../components/home/Hero";
import HowItWorks from "../components/home/HowItWorks";
import PopularPrograms from "../components/home/PopularPrograms";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale } from "../lib/i18n";

export const Route = createFileRoute("/")({
	component: Index,
});

function Index() {
	const locale = defaultLocale;

	return (
		<BaseLayout title="KudaDalje.info">
			<Hero locale={locale} />
			<ComparisonPreview locale={locale} />
			<PopularPrograms locale={locale} />
			<HowItWorks locale={locale} />
			<BetaFeedback locale={locale} />
		</BaseLayout>
	);
}
