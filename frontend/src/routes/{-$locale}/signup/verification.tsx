import { createFileRoute } from "@tanstack/react-router";
import VerificationPage from "../../../components/auth/VerificationPage.tsx";
import { getTranslations } from "../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/signup/verification")({
	component: () => {
		const { locale, t } = Route.useLoaderData();
		return <VerificationPage locale={locale} t={t} />;
	},
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["auth"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.auth.verification.title} · KudaDalje.info` }]
			: [],
	}),
});
