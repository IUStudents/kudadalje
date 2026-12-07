import { createFileRoute } from "@tanstack/react-router";
import DestinationPage, {
	destinationTitle,
} from "../components/pages/DestinationPage.tsx";

export const Route = createFileRoute("/quiz")({
	// Client-side only: the server sends the shell and the client renders the
	// page. Use this for views that depend on browser-only state.
	ssr: false,
	component: () => <DestinationPage destination="quiz" />,
	head: () => ({ meta: [{ title: destinationTitle("quiz") }] }),
});
