import { createFileRoute } from "@tanstack/react-router";
import SharedQuizResultPage from "../../../../components/quiz/SharedQuizResultPage.tsx";
import { getTranslations } from "../../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/quiz/results/$resultId")({
	component: SharedQuizResultPage,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["quiz"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{
						title: `${loaderData.t.quiz.sharing.reportTitle} · KudaDalje.info`,
					},
					{ name: "robots", content: "noindex" },
				]
			: [{ name: "robots", content: "noindex" }],
	}),
});
