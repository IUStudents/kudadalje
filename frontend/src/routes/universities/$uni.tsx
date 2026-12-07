import { createFileRoute, useParams } from "@tanstack/react-router";

export const Route = createFileRoute("/universities/$uni")({
	component: RouteComponent,
});

function RouteComponent() {
	const { uni } = useParams({ from: "/universities/$uni" });
	return <div>Hello {uni}!</div>;
}
