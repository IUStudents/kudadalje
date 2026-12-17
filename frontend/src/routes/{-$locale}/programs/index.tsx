import { createFileRoute } from "@tanstack/react-router";
import DestinationPage, {
	destinationTitle,
} from "../../../components/pages/DestinationPage.tsx";

export const Route = createFileRoute("/{-$locale}/programs/")({
	component: () => <DestinationPage destination="programs" />,
	head: () => ({ meta: [{ title: destinationTitle("programs") }] }),
});
