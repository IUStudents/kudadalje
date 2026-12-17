import { createFileRoute } from "@tanstack/react-router";
import { destinationTitle } from "../../../components/pages/DestinationPage.tsx";
import UniversityDirectory from "../../../components/universities/UniversityDirectory.tsx";

export const Route = createFileRoute("/{-$locale}/universities/")({
	validateSearch: (search: Record<string, unknown>): { view?: "forum" } =>
		search.view === "forum" ? { view: "forum" } : {},
	component: UniversityDirectoryRoute,
	head: () => ({ meta: [{ title: destinationTitle("universities") }] }),
});

function UniversityDirectoryRoute() {
	const { view } = Route.useSearch();
	return <UniversityDirectory openForum={view === "forum"} />;
}
