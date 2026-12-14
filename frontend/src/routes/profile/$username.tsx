import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "../../components/NotFound";
import ProfilePage from "../../components/profile/ProfilePage";
import { profiles } from "../../data/profiles";
import { getUniversityBySlug } from "../../data/universities";
import { defaultLocale, getTranslations } from "../../lib/i18n";

export const Route = createFileRoute("/profile/$username")({
	validateSearch: (search: Record<string, unknown>): { from?: string } =>
		typeof search.from === "string" && getUniversityBySlug(search.from)
			? { from: search.from }
			: {},
	loader: ({ params }) => {
		if (!profiles.some((p) => p.username === params.username)) throw notFound();
		return params.username;
	},
	notFoundComponent: NotFound,
	component: PublicProfilePage,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).profile.public} · KudaDalje.info`,
			},
		],
	}),
});

function PublicProfilePage() {
	return (
		<ProfilePage
			username={Route.useLoaderData()}
			forum={Route.useSearch().from}
		/>
	);
}
