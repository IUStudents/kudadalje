import { createFileRoute } from "@tanstack/react-router";
import UniversityDetail from "../../../components/universities/UniversityDetail.tsx";
import { getUniversityBySlug } from "../../../data/universities.ts";

export const Route = createFileRoute("/{-$locale}/universities/$uni")({
	component: RouteComponent,
	loader: ({ context }) => ({ locale: context.locale }),
	validateSearch: (search: Record<string, unknown>): { faculty?: string } =>
		typeof search.faculty === "string" ? { faculty: search.faculty } : {},
	head: ({ params, loaderData }) => {
		const university = getUniversityBySlug(params.uni);
		const locale = loaderData?.locale;
		const name = university
			? locale
				? university.name[locale] || university.name.en
				: university.name.en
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
	const { uni } = Route.useParams();
	const { faculty } = Route.useSearch();
	return <UniversityDetail uni={uni} facultyId={faculty} />;
}
