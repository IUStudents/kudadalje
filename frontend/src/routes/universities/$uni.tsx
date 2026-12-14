import { createFileRoute, useParams } from "@tanstack/react-router";
import UniversityDetail from "../../components/universities/UniversityDetail";
import { getUniversityBySlug } from "../../data/universities";
import { defaultLocale } from "../../lib/i18n";

export const Route = createFileRoute("/universities/$uni")({
	component: RouteComponent,
	validateSearch: (search: Record<string, unknown>): { faculty?: string } =>
		typeof search.faculty === "string" ? { faculty: search.faculty } : {},
	head: ({ params }) => {
		const university = getUniversityBySlug(params.uni);
		const name = university
			? university.name[defaultLocale] || university.name.en
			: params.uni;
		return {
			meta: [
				{
					title: `${name} · KudaDalje.info`,
				},
			],
		};
	},
});

function RouteComponent() {
	const { uni } = useParams({ from: "/universities/$uni" });
	const { faculty } = Route.useSearch();
	return <UniversityDetail uni={uni} facultyId={faculty} />;
}
