import { createFileRoute } from "@tanstack/react-router";
import NotFound from "../../../components/NotFound.tsx";
import ProfilePage from "../../../components/profile/ProfilePage.tsx";
import { getUniversityBySlug } from "../../../data/universities.ts";
import { isForumId } from "../../../lib/forum/intent";
import { getTranslations } from "../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/profile/$username")({
	validateSearch: (
		search: Record<string, unknown>,
	): { from?: string; faculty?: string; question?: string; reply?: string } => {
		const uni =
			typeof search.from === "string"
				? getUniversityBySlug(search.from)
				: undefined;
		if (!uni) return {};
		const faculty = uni.faculties.find((f) => f.id === search.faculty)?.id;
		return {
			from: uni.slug,
			...(faculty ? { faculty } : {}),
			...(isForumId(search.question)
				? {
						question: search.question,
						...(isForumId(search.reply) ? { reply: search.reply } : {}),
					}
				: {}),
		};
	},
	loader: async ({ context, params }) => {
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
	return <ProfilePage username={Route.useLoaderData().username} />;
}
