import { createFileRoute } from "@tanstack/react-router";
import ProfilePage from "../components/profile/ProfilePage";
import { defaultLocale, getTranslations } from "../lib/i18n";

export const Route = createFileRoute("/dashboard")({
	component: () => <ProfilePage />,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).profile.mine} · KudaDalje.info`,
			},
		],
	}),
});
