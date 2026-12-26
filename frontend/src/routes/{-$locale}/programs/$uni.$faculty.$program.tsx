import { createFileRoute, notFound } from "@tanstack/react-router";
import NotFound from "../../../components/NotFound";
import ApiProgramDetail, {
	catalogProgramToView,
} from "../../../components/programs/ApiProgramDetail";
import ProgramDetail, {
	type ProgramView,
} from "../../../components/programs/ProgramDetail";
import { resolveProgram } from "../../../data/programs";
import { getTranslations } from "../../../lib/locale";
import {
	PublicApiHttpError,
	PublicApiNotFoundError,
} from "../../../lib/publicApi";
import {
	fetchProgramDetail,
	isCatalogSlug,
} from "../../../lib/universityCatalog";

export const Route = createFileRoute(
	"/{-$locale}/programs/$uni/$faculty/$program",
)({
	loader: async ({ context: { locale }, params }) => {
		const staticProgram = resolveProgram(params, locale);
		if (staticProgram) {
			const { programDetail } = await getTranslations(locale, [
				"programDetail",
			]);
			return {
				locale,
				program: staticProgram as ProgramView,
				copy: programDetail,
			};
		}

		if (
			!isCatalogSlug(params.uni) ||
			!isCatalogSlug(params.faculty) ||
			!isCatalogSlug(params.program)
		) {
			throw notFound();
		}

		const [{ programDetail }, remoteResult] = await Promise.all([
			getTranslations(locale, ["programDetail"]),
			fetchProgramDetail(params, locale).then(
				(data) => ({ ok: true as const, data }),
				(error: unknown) => ({ ok: false as const, error }),
			),
		]);

		if (remoteResult.ok) {
			return {
				locale,
				program: catalogProgramToView(
					remoteResult.data,
					programDetail,
					locale,
					`${params.uni}/${params.faculty}/${params.program}`,
				),
				copy: programDetail,
			};
		}

		if (
			remoteResult.error instanceof PublicApiNotFoundError ||
			(remoteResult.error instanceof PublicApiHttpError &&
				[400, 404, 414].includes(remoteResult.error.status))
		) {
			throw notFound();
		}

		return { locale, program: undefined, copy: programDetail };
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
					// Only mark noindex if transient API failure deferred loading to client.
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
