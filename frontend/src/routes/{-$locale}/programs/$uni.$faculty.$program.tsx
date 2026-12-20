import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "../../../components/NotFound";
import ProgramDetail from "../../../components/programs/ProgramDetail";
import { resolveProgram } from "../../../data/programs";
import { getTranslations } from "../../../lib/locale";

export const Route = createFileRoute(
	"/{-$locale}/programs/$uni/$faculty/$program",
)({
	loader: async ({ context: { locale }, params }) => {
		const program = resolveProgram(params, locale);
		if (!program) throw notFound();
		const { programDetail } = await getTranslations(locale, ["programDetail"]);
		return { locale, program, copy: programDetail };
	},
	notFoundComponent: NotFound,
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{
						title: `${loaderData.program.name} · ${loaderData.program.abbreviation} · KudaDalje.info`,
					},
				]
			: [],
	}),
	component: ProgramPage,
});

function ProgramPage() {
	const { uni, faculty, program } = Route.useParams();
	return (
		<ProgramDetail
			{...Route.useLoaderData()}
			uni={uni}
			faculty={faculty}
			slug={program}
		/>
	);
}
