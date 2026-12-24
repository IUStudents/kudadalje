import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "../../../components/NotFound";
import ApiProgramDetail from "../../../components/programs/ApiProgramDetail";
import ProgramDetail from "../../../components/programs/ProgramDetail";
import { resolveProgram } from "../../../data/programs";
import { getUniversityBySlug } from "../../../data/universities";
import { getTranslations } from "../../../lib/locale";

export const Route = createFileRoute(
	"/{-$locale}/programs/$uni/$faculty/$program",
)({
	loader: async ({ context: { locale }, params }) => {
		const program = resolveProgram(params, locale);
		// The browser looks up other programs of a known university in the API.
		if (!program && !getUniversityBySlug(params.uni)) throw notFound();
		const { programDetail } = await getTranslations(locale, ["programDetail"]);
		return { locale, program, copy: programDetail };
	},
	notFoundComponent: NotFound,
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{
						title: loaderData.program
							? `${loaderData.program.name} · ${loaderData.program.abbreviation} · KudaDalje.info`
							: `${loaderData.copy.fields.general} · KudaDalje.info`,
					},
					// The server cannot tell yet whether this program exists.
					...(loaderData.program
						? []
						: [{ name: "robots", content: "noindex" }]),
				]
			: [],
	}),
	component: ProgramPage,
});

function ProgramPage() {
	const { uni, faculty, program: slug } = Route.useParams();
	const { locale, program, copy } = Route.useLoaderData();
	if (!program)
		return (
			<ApiProgramDetail
				key={`${uni}/${faculty}/${slug}`}
				params={{ uni, faculty, program: slug }}
				locale={locale}
				copy={copy}
			/>
		);
	return (
		<ProgramDetail
			locale={locale}
			program={program}
			copy={copy}
			uni={uni}
			faculty={faculty}
			slug={slug}
		/>
	);
}
