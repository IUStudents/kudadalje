import { getRouteApi, Link } from "@tanstack/react-router";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import type { Translations } from "../../lib/locale.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus.ts";
import Container from "../ui/Container.tsx";

const localeRoute = getRouteApi("/{-$locale}");

type Destination =
	keyof Translations<"common">["common"]["mobileNavigation"]["destinations"];

/** Page title for a destination route, shared by the route's `head` and the component. */
export function destinationTitle(destination: Destination): string {
	return `${destination} · KudaDalje.info`;
}

export default function DestinationPage({
	destination,
}: {
	destination: Destination;
}) {
	const { common } = localeRoute.useLoaderData().t;
	const t = common.mobileNavigation;
	const heading = useRouteHeadingFocus();
	const title = t.destinations[destination];
	return (
		<BaseLayout>
			<Container className="py-12">
				<h1
					ref={heading}
					tabIndex={-1}
					className="font-display text-4xl font-semibold"
				>
					{title}
				</h1>
				<p className="my-4 text-muted">{t.comingSoon}</p>
				<Link
					to="/{-$locale}"
					className="inline-flex min-h-11 items-center font-bold underline"
				>
					{t.home}
				</Link>
			</Container>
		</BaseLayout>
	);
}
