import { createFileRoute } from "@tanstack/react-router";
import VerifyEmailChangePage from "../../../../components/settings/VerifyEmailChangePage.tsx";
import { getTranslations } from "../../../../lib/locale.ts";

export const Route = createFileRoute(
	"/{-$locale}/settings/account/verify-email",
)({
	component: () => {
		const { locale, t } = Route.useLoaderData();
		return <VerifyEmailChangePage locale={locale} t={t} />;
	},
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["settings"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{
						title: `${loaderData.t.settings.emailChangeVerify.title} · KudaDalje.info`,
					},
				]
			: [],
	}),
});
