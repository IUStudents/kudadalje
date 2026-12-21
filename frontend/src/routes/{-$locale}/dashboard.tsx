import { createFileRoute } from "@tanstack/react-router";
import DashboardPage from "../../components/profile/DashboardPage.tsx";
import { getTranslations } from "../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/dashboard")({
	component: () => <DashboardPage />,
	loader: async ({ context }) => ({
		t: await getTranslations(context.locale, ["profile"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.profile.mine} · KudaDalje.info` }]
			: [],
	}),
});
