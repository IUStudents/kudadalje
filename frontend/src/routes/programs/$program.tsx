import { createFileRoute, useParams } from "@tanstack/react-router";

export const Route = createFileRoute("/programs/$program")({
	component: RouteComponent,
});

function RouteComponent() {
	const { program } = useParams({ from: "/programs/$program" });
	return <div>Hello {program}!</div>;
}
