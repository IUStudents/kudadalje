import { Link } from "@tanstack/react-router";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import {
	defaultLocale,
	getTranslations,
	type Translations,
} from "../../lib/i18n.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus.ts";
import Container from "../ui/Container.tsx";

type Destination = keyof Translations["mobileNavigation"]["destinations"];

/** Page title for a destination route, shared by the route's `head` and the component. */
export function destinationTitle(destination: Destination): string {
	const { destinations } = getTranslations(defaultLocale).mobileNavigation;
	return `${destinations[destination]} · KudaDalje.info`;
}

export default function DestinationPage({
	destination,
}: {
	destination: Destination;
}) {
	const t = getTranslations(defaultLocale).mobileNavigation;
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
					to="/"
					className="inline-flex min-h-11 items-center font-bold underline"
				>
					{t.home}
				</Link>
			</Container>
		</BaseLayout>
	);
}
