import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "../components/auth/AuthPage";
import { defaultLocale, getTranslations } from "../lib/i18n.ts";

export const Route = createFileRoute("/signup")({
	component: () => <AuthPage mode="signup" />,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).about.title} · KudaDalje.info`,
			},
		],
	}),
});
