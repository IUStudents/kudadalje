import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "../../components/auth/AuthPage.tsx";
import { getTranslations } from "../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/signup")({
	component: () => <AuthPage mode="signup" />,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["auth"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.auth.signup.title} · KudaDalje.info` }]
			: [],
	}),
});
