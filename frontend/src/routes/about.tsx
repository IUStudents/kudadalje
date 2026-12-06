import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import darkBook from "../assets/about/book-dark.svg";
import lightBook from "../assets/about/book-light.svg";
import Container from "../components/ui/Container";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale, getTranslations } from "../lib/i18n";

export const Route = createFileRoute("/about")({ component: About });

function About() {
	const { title, body } = getTranslations(defaultLocale).about;
	const heading = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		heading.current?.focus({ preventScroll: true });
	}, []);

	return (
		<BaseLayout title={`${title} · KudaDalje.info`}>
			<section aria-labelledby="about-title" className="lg:px-5">
				<Container className="grid pt-[34px] pb-[86px] lg:grid-cols-[7fr_5fr] lg:items-start lg:px-0 lg:pt-[89px] lg:pb-[97px]">
					<div className="contents lg:block lg:pr-12 lg:pt-[49px]">
						<h1
							id="about-title"
							ref={heading}
							tabIndex={-1}
							className="font-display text-[38px] leading-[1.16] font-semibold text-text lg:text-[64px]"
						>
							{title}
						</h1>
						<p className="row-start-3 mt-5 text-[17px] leading-[1.55] text-muted lg:mt-[29px] lg:text-xl lg:leading-[1.55]">
							{body}
						</p>
					</div>
					<div className="row-start-2 mt-[29px] w-full max-w-120 lg:row-start-auto lg:mt-0">
						<img
							src={lightBook}
							width="480"
							height="300"
							alt=""
							className="aspect-[8/5] w-full in-[.dark]:hidden"
						/>
						<img
							src={darkBook}
							width="480"
							height="300"
							alt=""
							className="hidden aspect-[8/5] w-full in-[.dark]:block"
						/>
					</div>
				</Container>
			</section>
		</BaseLayout>
	);
}
