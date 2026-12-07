import { createFileRoute } from "@tanstack/react-router";
import DestinationPage, {
	destinationTitle,
} from "../../components/pages/DestinationPage.tsx";

export const Route = createFileRoute("/universities/")({
	component: () => <DestinationPage destination="universities" />,
	head: () => ({ meta: [{ title: destinationTitle("universities") }] }),
});
