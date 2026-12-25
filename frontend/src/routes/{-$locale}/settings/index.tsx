import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "../../../components/settings/SettingsPage.tsx";
import { getTranslations } from "../../../lib/locale.ts";

type SettingsTab = "profile" | "account" | "security" | "notifications";

function isSettingsTab(value: unknown): value is SettingsTab {
	return (
		value === "profile" ||
		value === "account" ||
		value === "security" ||
		value === "notifications"
	);
}

export const Route = createFileRoute("/{-$locale}/settings/")({
	component: SettingsPage,
	ssr: false,
	validateSearch: (search): { tab?: SettingsTab } => ({
		tab: isSettingsTab(search.tab) ? search.tab : undefined,
	}),
	loader: async ({ context }) => ({
		t: await getTranslations(context.locale, ["profile"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.profile.settings} · KudaDalje.info` }]
			: [],
	}),
});
