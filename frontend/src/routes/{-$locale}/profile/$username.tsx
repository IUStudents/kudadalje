import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "../../../components/NotFound.tsx";
import ProfilePage from "../../../components/profile/ProfilePage.tsx";
import { profiles } from "../../../data/profiles.ts";
import { getUniversityBySlug } from "../../../data/universities.ts";
import { getTranslations } from "../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/profile/$username")({
	validateSearch: (search: Record<string, unknown>): { from?: string } =>
		typeof search.from === "string" && getUniversityBySlug(search.from)
			? { from: search.from }
			: {},
	loader: async ({ context, params }) => {
		if (!profiles.some((p) => p.username === params.username)) throw notFound();
		return {
			username: params.username,
			t: await getTranslations(context.locale, ["profile"]),
		};
	},
	notFoundComponent: NotFound,
	component: PublicProfilePage,
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.profile.public} · KudaDalje.info` }]
			: [],
	}),
});

function PublicProfilePage() {
	return (
		<ProfilePage
			username={Route.useLoaderData().username}
			forum={Route.useSearch().from}
		/>
	);
}
