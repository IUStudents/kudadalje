import { createFileRoute } from "@tanstack/react-router";
import AuthPage from "../../components/auth/AuthPage.tsx";
import { validateLoginSearch } from "../../lib/authRedirect.ts";
import { getTranslations } from "../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/login")({
	validateSearch: validateLoginSearch,
	component: () => <AuthPage mode="login" t={Route.useLoaderData().t} />,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["auth"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.auth.login.title} · KudaDalje.info` }]
			: [],
	}),
});
