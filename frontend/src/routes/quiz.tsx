import { createFileRoute } from "@tanstack/react-router";
import QuizPage from "../components/quiz/QuizPage.tsx";

export const Route = createFileRoute("/quiz")({
  ssr: false,
	component: QuizPage,
});
