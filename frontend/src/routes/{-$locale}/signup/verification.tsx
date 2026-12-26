import { createFileRoute, useLocation } from "@tanstack/react-router";
import VerificationPage from "../../../components/auth/VerificationPage.tsx";
import { validateLoginSearch } from "../../../lib/authRedirect.ts";
import { getTranslations } from "../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/signup/verification")({
	validateSearch: validateLoginSearch,
	component: () => {
		const { locale, t } = Route.useLoaderData();
		const { redirect } = Route.useSearch();
		const registrationNotice = useLocation({
			select: (location) => location.state.registrationNotice,
		});
		const forumIntent = useLocation({ select: (l) => l.state.forumIntent });
		const bookmarkIntent = useLocation({
			select: (l) => l.state.bookmarkIntent,
		});
		return (
			<VerificationPage
				locale={locale}
				t={t}
				redirect={redirect}
				registrationNotice={registrationNotice}
				forumIntent={forumIntent}
				bookmarkIntent={bookmarkIntent}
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
