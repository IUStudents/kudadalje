import { createFileRoute } from "@tanstack/react-router";
import DestinationPage from "../components/DestinationPage";

export const Route = createFileRoute("/quiz")({
	component: () => <DestinationPage destination="quiz" />,
});
