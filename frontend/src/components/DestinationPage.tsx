import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale, getTranslations, type Translations } from "../lib/i18n";
import Container from "./ui/Container";

type Destination = keyof Translations["mobileNavigation"]["destinations"];

export default function DestinationPage({
	destination,
}: {
	destination: Destination;
}) {
	const t = getTranslations(defaultLocale).mobileNavigation;
	const heading = useRef<HTMLHeadingElement>(null);
	const title = t.destinations[destination];
	useEffect(() => {
		heading.current?.focus();
	}, []);
	return (
		<BaseLayout title={`${title} · KudaDalje.info`}>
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
