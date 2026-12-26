import { getRouteApi } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { validPosition } from "../../data/campuses";
import type { CampusMapsConfig } from "../../lib/campusMapsConfig";
import type { Locale, Translations } from "../../lib/locale";
import type { PublicUniversityDetail } from "../../lib/universityCatalog";
import { resolveUniversityMedia } from "../../lib/universityMedia";
import CampusMap, { type MapSite } from "./CampusMap";
import UniversityPicture from "./UniversityPicture";

const route = getRouteApi("/{-$locale}/universities/$uni");

type CampusOverviewProps = {
	university: PublicUniversityDetail;
	locale: Locale;
	copy: Translations<"universityDetail">["universityDetail"];
	mapsConfig: CampusMapsConfig;
};

const panel =
	"flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-6";

function hasDistinctFacultyLocations(
	faculties: PublicUniversityDetail["faculties"],
) {
	const coords = new Set(
		faculties
			.filter((faculty) =>
				validPosition({ lat: faculty.latitude, lng: faculty.longitude }),
			)
			.map(
				(faculty) =>
					`${faculty.latitude.toFixed(5)},${faculty.longitude.toFixed(5)}`,
			),
	);
	return coords.size > 1;
}

export function buildActiveMapSite(
	university: PublicUniversityDetail,
	activeFaculty?: PublicUniversityDetail["faculties"][number],
): MapSite | undefined {
	if (hasDistinctFacultyLocations(university.faculties) && activeFaculty) {
		const facultyEntrance = {
			lat: activeFaculty.latitude,
			lng: activeFaculty.longitude,
		};
		if (validPosition(facultyEntrance)) {
			return {
				id: `faculty-${activeFaculty.slug}`,
				name: activeFaculty.name,
				primary: true,
				entrance: facultyEntrance,
				placeId: activeFaculty.placeId,
			};
		}
	}

	const mainEntrance = {
		lat: university.latitude,
		lng: university.longitude,
	};
	if (validPosition(mainEntrance)) {
		return {
			id: `university-${university.slug}`,
			name: university.name,
			address: university.address.trim() || null,
			primary: true,
			entrance: mainEntrance,
			placeId: university.placeId,
		};
	}

	return undefined;
}

export default function CampusOverview({
	university,
	locale,
	copy,
	mapsConfig,
}: CampusOverviewProps) {
	const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
	const facultyParam = route.useSearch({ select: (search) => search.faculty });
	const activeFaculty =
		university.faculties.find(
			(faculty) => faculty.slug === facultyParam || faculty.id === facultyParam,
		) ?? university.faculties[0];
	const address = university.address.trim() || copy.addressUnavailable;
	const logoMedia = resolveUniversityMedia(university.logoUrl, "logo");
	const showLogo =
		logoMedia !== null && failedLogoSrc !== logoMedia.fallbackSrc;
	const isIbuLogo = showLogo && university.slug === "ibu";
	const isUnsaLogo = showLogo && university.slug === "unsa";
	const activeSite = useMemo(
		() => buildActiveMapSite(university, activeFaculty),
		[university, activeFaculty],
	);
	const sites = useMemo(() => (activeSite ? [activeSite] : []), [activeSite]);

	return (
		<div className="mt-6 grid grid-cols-1 gap-4 wrap-anywhere sm:grid-cols-[clamp(224px,40%,320px)_minmax(0,1fr)] sm:gap-5 lg:mt-8 lg:grid-cols-[clamp(280px,25vw,312px)_repeat(2,minmax(0,1fr))] lg:gap-6">
			<div
				data-logo-frame={university.slug}
				className={`flex w-full min-w-0 items-center justify-center overflow-hidden ${
					isIbuLogo
						? "max-sm:aspect-4/3 sm:h-full rounded-campus in-[.dark]:bg-white"
						: "aspect-4/3 self-center sm:aspect-square"
				}`}
			>
				{showLogo &&
					(isUnsaLogo ? (
						<div className="relative flex aspect-square h-full max-w-full items-center justify-center">
							<span
								aria-hidden="true"
								data-logo-backdrop="unsa"
								className="pointer-events-none absolute inset-[1%] hidden rounded-full bg-white in-[.dark]:block"
							/>
							<UniversityPicture
								media={logoMedia}
								loading="eager"
								decoding="async"
								onError={() => setFailedLogoSrc(logoMedia.fallbackSrc)}
								pictureClassName="relative flex size-full items-center justify-center"
								imgClassName="size-full object-contain"
							/>
						</div>
					) : (
						<UniversityPicture
							media={logoMedia}
							loading="eager"
							decoding="async"
							onError={() => setFailedLogoSrc(logoMedia.fallbackSrc)}
							pictureClassName={
								isIbuLogo
									? "flex w-full items-center justify-center max-sm:h-full sm:aspect-square"
									: "flex size-full items-center justify-center"
							}
							imgClassName="size-full object-contain"
						/>
					))}
			</div>

			<div className={panel}>
				<span
					data-type={university.sector}
					className="inline-flex min-h-7 min-w-[115px] items-center justify-center self-start rounded-[4px_12px] bg-campus-public px-3 text-sm font-bold text-campus-ink data-[type=private]:bg-campus-private"
				>
					{copy.institutionType[university.sector]}
				</span>
				<dl className="mt-5">
					<div>
						<dt className="text-sm font-medium text-muted">{copy.location}</dt>
						<dd className="mt-1 text-lg text-text">{address}</dd>
					</div>
				</dl>
			</div>

			<div
				className={`${panel} min-h-32 items-center justify-center gap-2 text-center sm:col-span-2 sm:min-h-40 lg:col-span-1`}
			>
				<CampusMap
					key={`${university.slug}:${locale}`}
					sites={sites}
					locale={locale}
					copy={copy.campusMap}
					mapsConfig={mapsConfig}
				/>
			</div>
		</div>
	);
}
