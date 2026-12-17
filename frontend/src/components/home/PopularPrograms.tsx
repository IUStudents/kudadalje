import { getRouteApi, Link } from "@tanstack/react-router";
import { localizeHref } from "../../data/navigation.ts";
import type { ProgramSummary } from "../../data/popularPrograms";
import type { Locale } from "../../lib/locale.ts";
import ProgramCard from "../programs/ProgramCard";
import SeeAllProgramsCard from "../programs/SeeAllProgramsCard";
import { Icon } from "../ui/Icon";
import Section from "../ui/Section";
import SectionHeading from "../ui/SectionHeading";

const homeRoute = getRouteApi("/{-$locale}/");
const popularProgramOrder = [
	"engineering",
	"economics",
	"medicine",
	"law",
	"psychology",
] as const;

type PopularProgramsProps = {
	locale?: Locale;
};

export default function PopularPrograms(_props: PopularProgramsProps) {
	const { locale } = homeRoute.useRouteContext();
	const popular = homeRoute.useLoaderData().t.home.popular;
	const programs: Array<
		ProgramSummary & { name: string; description: string }
	> = popularProgramOrder.map((slug) => ({
		id: slug,
		slug,
		href: localizeHref(`/programs/${slug}`, locale),
		iconId: slug,
		nameKey: slug,
		...popular.programs[slug],
	}));
	const seeAllHref = localizeHref(popular.seeAllHref, locale);

	return (
		<Section
			aria-labelledby="popular-heading"
			padding="lg"
			bg="bg-alt"
			className="relative z-20 shadow-section"
		>
			<div className="flex items-center justify-between gap-4">
				<SectionHeading className="lg:text-3xl font-semibold">
					{popular.title}
				</SectionHeading>
				<Link
					to={seeAllHref}
					className="hidden items-center gap-2 font-sans text-[15px] leading-normal font-bold text-text hover:underline decoration-1 underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text lg:inline-flex"
				>
					{popular.seeAll}
					<Icon name="arrow-right" className="size-4.5" />
				</Link>
			</div>

			<div className="hidden lg:mt-6 lg:grid lg:gap-3 lg:grid-cols-5">
				{programs.map((program) => (
					<ProgramCard
						key={program.id.toString()}
						program={program}
						variant="c"
					/>
				))}
			</div>

			<div className="mt-6 grid grid-cols-2 gap-3 lg:hidden">
				{programs.map((program, index) => (
					<ProgramCard
						key={program.id.toString()}
						program={program}
						variant={index % 2 === 0 ? "a" : "b"}
					/>
				))}
				<SeeAllProgramsCard label={popular.allPrograms} href={seeAllHref} />
			</div>
		</Section>
	);
}
