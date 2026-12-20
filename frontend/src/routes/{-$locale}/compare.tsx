import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import ComparePage from "../../components/compare/ComparePage";
import { getTranslations } from "../../lib/locale";
import { useIsInitialPageLoad } from "../../lib/navigationHistory";

export const Route = createFileRoute("/{-$locale}/compare")({
	loader: async ({ context: { locale } }) => ({
		locale,
		t: await getTranslations(locale, [
			"compare",
			"programDetail",
			"universityDetail",
		]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{ title: `${loaderData.t.compare.title} · KudaDalje.info` },
					{ name: "description", content: loaderData.t.compare.intro },
				]
			: [],
	}),
	component: CompareRoute,
});

function CompareRoute() {
	const { locale, t } = Route.useLoaderData();
	const intent = useLocation({
		select: (location) => location.state.compareIntent,
	});
	const initial = useIsInitialPageLoad();
	const navigate = Route.useNavigate();

	// Only an in-app visit can seed Program 1. Back and refresh must start empty.
	useEffect(() => {
		if (!intent) return;
		void navigate({
			replace: true,
			resetScroll: false,
			state: ({ compareIntent: _, ...rest }) => rest,
		});
	}, [intent, navigate]);

	return (
		<ComparePage
			key={locale}
			locale={locale}
			t={t}
			initialProgram={initial ? undefined : intent}
		/>
	);
}
