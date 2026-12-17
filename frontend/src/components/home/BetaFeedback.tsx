import { getRouteApi, Link } from "@tanstack/react-router";
import type { Locale } from "../../lib/locale.ts";
import { Icon } from "../ui/Icon";
import Section from "../ui/Section";

const homeRoute = getRouteApi("/{-$locale}/");

type BetaFeedbackProps = {
	locale?: Locale;
};

export default function BetaFeedback(_props: BetaFeedbackProps) {
	const { t } = homeRoute.useLoaderData();
	const beta = t.home.beta;

	return (
		<Section
			aria-labelledby="beta-heading"
			padding="xxl"
			bg="bg-bg"
			className="relative z-10"
		>
			<div className="flex flex-col items-start gap-2 rounded-campus border border-text bg-alt p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-8">
				<div className="flex flex-col gap-2">
					<h2
						className="font-display text-[20px] leading-tight font-semibold text-text lg:text-[24px]"
						style={{ fontVariationSettings: "'SOFT' 0, 'WONK' 1" }}
						id="beta-heading"
					>
						{beta.title}
					</h2>
					<p className="font-sans text-[15px] leading-snug text-muted lg:text-[16px]">
						{beta.body}
					</p>
				</div>
				<Link
					to="/{-$locale}/survey"
					params={(prev) => ({ ...prev })}
					className="inline-flex shrink-0 items-center gap-2.5 font-sans text-[16px] leading-normal font-bold text-text underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
				>
					{beta.link}
					<Icon name="arrow-right" className="size-4.5" />
				</Link>
			</div>
		</Section>
	);
}
