import { createFileRoute } from "@tanstack/react-router";
import LegalPageLayout, {
	legalMeta,
} from "../../components/legal/LegalPageLayout";
import { getTranslations } from "../../lib/locale";

export const Route = createFileRoute("/{-$locale}/terms")({
	loader: async ({ context }) => {
		const { terms } = await getTranslations(context.locale, ["terms"]);
		return terms;
	},
	head: ({ loaderData }) => ({ meta: legalMeta(loaderData) }),
	component: Terms,
});

function Terms() {
	return (
		<LegalPageLayout document={Route.useLoaderData()} revision="2026-12-24" />
	);
}
