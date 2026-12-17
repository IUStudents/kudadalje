import { createFileRoute } from "@tanstack/react-router";
import ProfilePage from "../../components/profile/ProfilePage.tsx";
import { getTranslations } from "../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/dashboard")({
	component: () => <ProfilePage />,
	loader: async ({ context }) => ({
		t: await getTranslations(context.locale, ["profile"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.profile.mine} · KudaDalje.info` }]
			: [],
	}),
});
