import { createFileRoute, getRouteApi } from "@tanstack/react-router";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createFileRoute("/{-$locale}/programs/$program")({
	component: RouteComponent,
	loader: ({ context }) => ({ locale: context.locale }),
});

function RouteComponent() {
	const { program } = Route.useParams();
	const { locale } = Route.useLoaderData();
	const { common } = localeRoute.useLoaderData().t;

	return (
		<div lang={locale}>
			<h1>{program}</h1>
			<p>{common.mobileNavigation.comingSoon}</p>
		</div>
	);
}
