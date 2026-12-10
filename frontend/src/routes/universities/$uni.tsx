import { createFileRoute, useParams } from "@tanstack/react-router";
import UniversityDetail from "../../components/universities/UniversityDetail";
import { getUniversityBySlug } from "../../data/universities";
import { defaultLocale } from "../../lib/i18n";

export const Route = createFileRoute("/universities/$uni")({
	component: RouteComponent,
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
	return <UniversityDetail uni={uni} />;
}
