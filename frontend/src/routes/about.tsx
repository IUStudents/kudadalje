import { createFileRoute } from "@tanstack/react-router";
import Container from "../components/ui/Container";
import { Icon } from "../components/ui/Icon";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale, getTranslations } from "../lib/i18n";
import useRouteHeadingFocus from "../lib/useRouteHeadingFocus";

export const Route = createFileRoute("/about")({ component: About });

function About() {
	const { title, body } = getTranslations(defaultLocale).about;
	const heading = useRouteHeadingFocus();

	return (
		<BaseLayout title={`${title} · KudaDalje.info`}>
			<section aria-labelledby="about-title" className="lg:px-5">
				<Container className="grid pt-8.5 pb-21.5 lg:grid-cols-[7fr_5fr] lg:items-start lg:px-0 lg:pt-22.25 lg:pb-24.25">
					<div className="contents lg:block lg:pr-12 lg:pt-12.25">
						<h1
							id="about-title"
							ref={heading}
							tabIndex={-1}
							className="font-display text-[38px] leading-[1.16] font-semibold text-text lg:text-[64px]"
						>
							{title}
						</h1>
						<p className="row-start-3 mt-5 text-[17px] leading-[1.55] text-muted lg:mt-7.25 lg:text-xl lg:leading-[1.55]">
							{body}
						</p>
					</div>
					<div className="row-start-2 mt-7.25 w-full max-w-120 lg:row-start-auto lg:mt-0">
						<div className="in-[.dark]:hidden">
							<Icon
								name="book-light"
								width="480"
								height="300"
								className="aspect-8/5 w-full"
							/>
						</div>
						<div className="hidden in-[.dark]:block">
							<Icon
								name="book-dark"
								width="480"
								height="300"
								className="aspect-8/5 w-full"
							/>
						</div>
					</div>
				</Container>
			</section>
		</BaseLayout>
	);
}
