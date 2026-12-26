import { useMemo, useState } from "react";
import { validPosition } from "../../data/campuses";
import type { CampusMapsConfig } from "../../lib/campusMapsConfig";
import type { Locale, Translations } from "../../lib/locale";
import type { PublicUniversityDetail } from "../../lib/universityCatalog";
import { resolveUniversityMedia } from "../../lib/universityMedia";
import CampusMap, { type MapSite } from "./CampusMap";
import UniversityPicture from "./UniversityPicture";

type CampusOverviewProps = {
	university: PublicUniversityDetail;
	locale: Locale;
	copy: Translations<"universityDetail">["universityDetail"];
	mapsConfig: CampusMapsConfig;
};

const panel =
	"flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-6";

function buildMapSites(university: PublicUniversityDetail): MapSite[] {
	const sites: MapSite[] = [];
	const mainEntrance = {
		lat: university.latitude,
		lng: university.longitude,
	};
	if (validPosition(mainEntrance)) {
		sites.push({
			id: `university-${university.slug}`,
			name: university.name,
			address: university.address.trim() || null,
			primary: true,
			entrance: mainEntrance,
			placeId: university.placeId,
		});
	}
	for (const faculty of university.faculties) {
		const entrance = { lat: faculty.latitude, lng: faculty.longitude };
		if (!validPosition(entrance)) continue;
		sites.push({
			id: `faculty-${faculty.slug}`,
			name: faculty.name,
			entrance,
			placeId: faculty.placeId,
		});
	}
	return sites;
}

export default function CampusOverview({
	university,
	locale,
	copy,
	mapsConfig,
}: CampusOverviewProps) {
	const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
	const address = university.address.trim() || copy.addressUnavailable;
	const logoMedia = resolveUniversityMedia(university.logoUrl, "logo");
	const showLogo =
		logoMedia !== null && failedLogoSrc !== logoMedia.fallbackSrc;
	const sites = useMemo(() => buildMapSites(university), [university]);

	return (
		<div className="mt-6 grid grid-cols-1 gap-4 wrap-anywhere sm:grid-cols-[clamp(224px,40%,320px)_minmax(0,1fr)] sm:gap-5 lg:mt-8 lg:grid-cols-[clamp(280px,25vw,312px)_repeat(2,minmax(0,1fr))] lg:gap-6">
			<div className="flex aspect-4/3 w-full min-w-0 items-center justify-center self-start overflow-hidden sm:aspect-square">
				{showLogo && (
					<UniversityPicture
						media={logoMedia}
						loading="eager"
						decoding="async"
						onError={() => setFailedLogoSrc(logoMedia.fallbackSrc)}
						pictureClassName="flex size-full items-center justify-center"
						imgClassName="size-full object-contain"
					/>
				)}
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
					location={address}
					copy={copy.campusMap}
					mapsConfig={mapsConfig}
				/>
			</div>
		</div>
	);
}
