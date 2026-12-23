import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "../../components/settings/SettingsPage.tsx";
import { getTranslations } from "../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/settings")({
	component: SettingsPage,
	ssr: false,
	loader: async ({ context }) => ({
		t: await getTranslations(context.locale, ["profile"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.profile.settings} · KudaDalje.info` }]
			: [],
	}),
});
