import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "../../components/NotFound";
import ProfilePage from "../../components/profile/ProfilePage";
import { demoProfile } from "../../data/profiles";
import { defaultLocale, getTranslations } from "../../lib/i18n";

export const Route = createFileRoute("/profile/$username")({
	loader: ({ params }) => {
		if (params.username !== demoProfile.username) throw notFound();
		return demoProfile;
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
	return <ProfilePage publicProfile={Route.useLoaderData()} />;
}
