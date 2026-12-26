import { createFileRoute } from "@tanstack/react-router";
import QuizPage from "../../../components/quiz/QuizPage.tsx";
import { getTranslations } from "../../../lib/locale.ts";

export const Route = createFileRoute("/{-$locale}/quiz/")({
	component: QuizPage,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["quiz"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.quiz.title} · KudaDalje.info` }]
			: [],
	}),
});
