import { Link } from "@tanstack/react-router";
import { getPopularSection } from "../../data/popularPrograms";
import type { Locale } from "../../lib/i18n";
import ProgramCard from "../programs/ProgramCard";
import SeeAllProgramsCard from "../programs/SeeAllProgramsCard";
import { Icon } from "../ui/Icon";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

type PopularProgramsProps = {
	locale?: Locale;
};

export default function PopularPrograms({
	locale = "en",
}: PopularProgramsProps) {
	const section = getPopularSection(locale);
	const allProgramsLabel = section.allPrograms;

	return (
		<Section
			aria-labelledby="popular-heading"
			padding="lg"
			bg="bg-alt"
			className="relative z-20 shadow-section"
		>
			<div className="flex items-center justify-between gap-4">
				<SectionHeading className="lg:text-3xl font-semibold">
					{section.title}
				</SectionHeading>
				<Link
					to={section.seeAllHref}
					className="hidden items-center gap-2 font-sans text-[15px] leading-normal font-bold text-text hover:underline decoration-1 underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:inline-flex"
				>
					{section.seeAll}
					<Icon name="arrow-right" className="size-4.5" />
				</Link>
			</div>

			<div className="hidden lg:mt-6 lg:grid lg:gap-3 lg:grid-cols-5">
				{section.programs.map((program) => (
					<ProgramCard key={program.id} program={program} variant="c" />
				))}
			</div>

			<div className="mt-6 grid grid-cols-2 gap-3 lg:hidden">
				{section.programs.map((program, index) => (
					<ProgramCard
						key={program.id}
						program={program}
						variant={index % 2 === 0 ? "a" : "b"}
					/>
				))}
				<SeeAllProgramsCard
					label={allProgramsLabel}
					href={section.seeAllHref}
				/>
			</div>
		</Section>
	);
}
