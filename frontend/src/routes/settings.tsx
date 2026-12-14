import { createFileRoute } from "@tanstack/react-router";
import SettingsPage from "../components/settings/SettingsPage";
import { defaultLocale, getTranslations } from "../lib/i18n";
export const Route = createFileRoute("/settings")({
	component: SettingsPage,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).profile.settings} · KudaDalje.info`,
			},
		],
	}),
});
