import { createFileRoute } from "@tanstack/react-router";
import QuizPage from "../components/quiz/QuizPage.tsx";
import { defaultLocale, getTranslations } from "../lib/i18n.ts";

export const Route = createFileRoute("/quiz")({
	component: QuizPage,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).about.title} · KudaDalje.info`,
			},
		],
	}),
});
