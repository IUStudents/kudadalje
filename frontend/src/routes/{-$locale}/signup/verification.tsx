import { createFileRoute, useLocation } from "@tanstack/react-router";
import VerificationPage from "../../../components/auth/VerificationPage.tsx";
import { getTranslations } from "../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/signup/verification")({
	component: () => {
		const { locale, t } = Route.useLoaderData();
		const registrationNotice = useLocation({
			select: (location) => location.state.registrationNotice,
		});
		return (
			<VerificationPage
				locale={locale}
				t={t}
				registrationNotice={registrationNotice}
				forumIntent={useLocation({ select: (l) => l.state.forumIntent })}
			/>
		);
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
