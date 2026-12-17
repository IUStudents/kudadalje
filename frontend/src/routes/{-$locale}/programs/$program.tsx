import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import NotFound from "../../../components/NotFound";
import { programLink } from "../../../data/navigation";
import { isPopularProgramCategory } from "../../../data/popularPrograms";
import { findProgramMatches } from "../../../data/programs";

export const Route = createFileRoute("/{-$locale}/programs/$program")({
	beforeLoad: ({ context, params }) => {
		const { program, locale } = params;
		if (isPopularProgramCategory(program)) {
			throw redirect({
				to: "/{-$locale}/programs",
				params: { locale },
				replace: true,
			});
		}
		const [match, another] = findProgramMatches(program);
		if (!match) throw notFound();
		if (another) {
			throw redirect({
				to: "/{-$locale}/universities",
				params: { locale },
				replace: true,
			});
		}
		throw redirect({
			...programLink(context.locale, match.uni, match.faculty, program),
			replace: true,
		});
	},
	notFoundComponent: NotFound,
});
