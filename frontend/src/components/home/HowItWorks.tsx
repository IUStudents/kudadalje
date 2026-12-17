import { getRouteApi } from "@tanstack/react-router";
import type { Locale } from "../../lib/locale.ts";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

const homeRoute = getRouteApi("/{-$locale}/");

type HowItWorksProps = {
	locale?: Locale;
};

export default function HowItWorks(_props: HowItWorksProps) {
	const t = homeRoute.useLoaderData().t.home.howItWorks;

	return (
		<Section
			aria-labelledby="how-it-works-heading"
			padding="lg"
			bg="bg-sage"
			className="relative z-20 shadow-section"
		>
			<SectionHeading
				id="how-it-works-heading"
				className="lg:text-[32px] font-semibold"
			>
				{t.title}
			</SectionHeading>
			<ol className="mt-6 grid gap-4 lg:grid-cols-3">
				{t.steps.map((step) => (
					<li
						key={step.number}
						className="flex items-start gap-4 rounded-campus border border-text bg-surface p-4"
					>
						<span
							aria-hidden="true"
							className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent font-sans text-[20px] leading-normal font-bold text-bg"
						>
							{step.number}
						</span>
						<div className="flex flex-col gap-1">
							<h3 className="font-sans text-[17px] leading-tight font-bold text-text">
								{step.title}
							</h3>
							<p className="font-sans text-[15px] leading-snug text-muted">
								{step.body}
							</p>
						</div>
					</li>
				))}
			</ol>
		</Section>
	);
}
