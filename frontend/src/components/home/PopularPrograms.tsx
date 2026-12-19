import { getRouteApi } from "@tanstack/react-router";
import ProgramCard from "../programs/ProgramCard";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

const homeRoute = getRouteApi("/{-$locale}/");

export default function PopularPrograms() {
	const { locale, programs, t } = homeRoute.useLoaderData();
	return (
		<Section
			aria-labelledby="popular-heading"
			padding="lg"
			bg="bg-alt"
			className="relative z-20 shadow-section"
		>
			<SectionHeading id="popular-heading" className="lg:text-3xl">
				{t.home.popular.title}
			</SectionHeading>
			<div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
				{programs.map((program) => (
					<ProgramCard
						key={`${program.uni}/${program.faculty}/${program.program}`}
						program={program}
						locale={locale}
					/>
				))}
			</div>
		</Section>
	);
}
