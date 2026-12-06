import { createFileRoute } from "@tanstack/react-router";
import DestinationPage from "../components/DestinationPage";

export const Route = createFileRoute("/programs")({
	component: () => <DestinationPage destination="programs" />,
});
