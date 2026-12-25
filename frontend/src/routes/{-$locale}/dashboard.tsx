import { createFileRoute } from "@tanstack/react-router";
import DashboardPage from "../../components/profile/DashboardPage.tsx";
import { getTranslations } from "../../lib/locale.ts";

type DashboardTab = "posts" | "replies" | "bookmarks" | "results";
type DashboardSearch = { tab?: DashboardTab };

function isDashboardTab(value: unknown): value is DashboardTab {
	return (
		value === "posts" ||
		value === "replies" ||
		value === "bookmarks" ||
		value === "results"
	);
}

export const Route = createFileRoute("/{-$locale}/dashboard")({
	component: () => <DashboardPage />,
	ssr: false,
	validateSearch: (search): DashboardSearch => ({
		tab: isDashboardTab(search.tab) ? search.tab : undefined,
	}),
	loader: async ({ context }) => ({
		t: await getTranslations(context.locale, ["profile", "universityDetail"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.profile.mine} · KudaDalje.info` }]
			: [],
	}),
});
