import { createFileRoute } from "@tanstack/react-router";
import UniversityDirectory from "../../../components/universities/UniversityDirectory.tsx";
import { getTranslations } from "../../../lib/locale";

export const Route = createFileRoute("/{-$locale}/universities/")({
	validateSearch: (search: Record<string, unknown>): { view?: "forum" } =>
		search.view === "forum" ? { view: "forum" } : {},
	component: UniversityDirectoryRoute,
	loader: ({ context }) =>
		getTranslations(context.locale, ["common", "universityDirectory"]),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.common.header.universities} · KudaDalje.info` }]
			: [],
	}),
});

function UniversityDirectoryRoute() {
	const { view } = Route.useSearch();
	return (
		<UniversityDirectory
			copy={Route.useLoaderData().universityDirectory}
			openForum={view === "forum"}
		/>
	);
}
