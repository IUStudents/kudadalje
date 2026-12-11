import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { universitiesData } from "../../data/universities";
import { getTranslations, type Locale } from "../../lib/i18n";
import Section from "../ui/Section";
import useUniversityRingMotion from "./useUniversityRingMotion";

export default function UniversityRing({ locale }: { locale: Locale }) {
	const scene = useRef<HTMLDivElement>(null);
	useUniversityRingMotion(scene);

	return (
		<Section
			aria-label={getTranslations(locale).home.header.universities}
			bg="bg-transparent"
			padding="sm"
			className="overflow-x-clip"
		>
			<div ref={scene} className="university-ring-scene mx-auto">
				<ul className="university-ring-cards">
					{universitiesData.map((university) => (
						<li key={university.slug} className="university-ring-slot">
							<Link
								to="/universities/$uni"
								params={{ uni: university.slug }}
								aria-label={`${university.name[locale]} · ${university.fullName[locale]}`}
								className="university-ring-card grid place-items-center rounded-campus border-[1.5px] border-sage bg-surface text-text shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
							>
								<span className="font-display text-5xl leading-none font-semibold sm:text-6xl">
									{university.name[locale]}
								</span>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</Section>
	);
}
