import { createFileRoute } from "@tanstack/react-router";
import { destinationTitle } from "../../components/pages/DestinationPage";
import UniversityDirectory from "../../components/universities/UniversityDirectory";

export const Route = createFileRoute("/universities/")({
	component: UniversityDirectory,
	head: () => ({ meta: [{ title: destinationTitle("universities") }] }),
});
