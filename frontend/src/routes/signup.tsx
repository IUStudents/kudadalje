import { createFileRoute } from "@tanstack/react-router";
import DestinationPage from "../components/pages/DestinationPage.tsx";

export const Route = createFileRoute("/signup")({
	component: () => <DestinationPage destination="signup" />,
});
