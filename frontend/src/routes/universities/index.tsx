import { createFileRoute } from "@tanstack/react-router";
import { destinationTitle } from "../../components/pages/DestinationPage";
import UniversityDirectory from "../../components/universities/UniversityDirectory";

export const Route = createFileRoute("/universities/")({
	validateSearch: (search: Record<string, unknown>): { view?: "forum" } =>
		search.view === "forum" ? { view: "forum" } : {},
	component: UniversityDirectoryRoute,
	head: () => ({ meta: [{ title: destinationTitle("universities") }] }),
});

function UniversityDirectoryRoute() {
	const { view } = Route.useSearch();
	return <UniversityDirectory openForum={view === "forum"} />;
}
