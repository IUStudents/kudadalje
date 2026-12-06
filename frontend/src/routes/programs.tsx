import { createFileRoute } from "@tanstack/react-router";
import DestinationPage from "../components/pages/DestinationPage.tsx";

export const Route = createFileRoute("/programs")({
	component: () => <DestinationPage destination="programs" />,
});
