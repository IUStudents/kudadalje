import { createFileRoute } from "@tanstack/react-router";
import LegalPageLayout, {
	legalMeta,
} from "../../components/legal/LegalPageLayout";
import { getTranslations } from "../../lib/locale";

export const Route = createFileRoute("/{-$locale}/privacy")({
	loader: async ({ context }) => {
		const { privacy } = await getTranslations(context.locale, ["privacy"]);
		return privacy;
	},
	head: ({ loaderData }) => ({ meta: legalMeta(loaderData) }),
	component: Privacy,
});

function Privacy() {
	return (
		<LegalPageLayout document={Route.useLoaderData()} revision="2026-12-21" />
	);
}
