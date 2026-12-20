import type { University } from "../../data/universities";
import type { Locale, Translations } from "../../lib/locale";

type CampusOverviewProps = {
	university: University;
	locale: Locale;
	copy: Translations<"universityDetail">["universityDetail"];
};

const panel =
	"flex min-w-0 flex-col rounded-campus border-[1.5px] border-sage bg-surface p-5 lg:p-6";

export default function CampusOverview({
	university,
	locale,
	copy,
}: CampusOverviewProps) {
	const { type, location, accreditation } = university;

	return (
		<div className="mt-6 grid grid-cols-1 gap-4 wrap-anywhere sm:grid-cols-[clamp(224px,40%,320px)_minmax(0,1fr)] sm:gap-5 lg:mt-8 lg:grid-cols-[clamp(280px,25vw,312px)_repeat(2,minmax(0,1fr))] lg:gap-6">
			<div className="flex aspect-4/3 w-full min-w-0 flex-col items-center justify-center gap-2 self-start overflow-hidden rounded-campus bg-campus-photo text-campus-caption sm:aspect-square">
				<svg
					aria-hidden="true"
					width="40"
					height="40"
					viewBox="0 0 40 40"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
				>
					<rect x="4" y="6" width="32" height="28" rx="4" />
					<circle cx="14" cy="15" r="3" />
					<path d="m5 30 9-9 6 5 7-10 8 10" />
				</svg>
				<span className="text-sm font-medium">{copy.campusPhoto}</span>
			</div>

			<div className={panel}>
				<span
					data-type={type}
					className="inline-flex min-h-7 min-w-[115px] items-center justify-center self-start rounded-[4px_12px] bg-campus-public px-3 text-sm font-bold text-campus-ink data-[type=private]:bg-campus-private"
				>
					{copy.institutionType[type]}
				</span>
				<dl className="mt-5">
					<div>
						<dt className="text-sm font-medium text-muted">{copy.location}</dt>
						<dd className="mt-1 text-lg text-text">
							{location[locale] || location.en}
						</dd>
					</div>
					<div className="mt-4 border-t border-sage pt-4 lg:mt-5 lg:pt-5">
						<dt className="text-sm font-medium text-muted">
							{copy.accreditation}
						</dt>
						<dd className="mt-1 text-lg text-text">
							{accreditation[locale] || accreditation.en}
						</dd>
					</div>
				</dl>
			</div>

			<div
				className={`${panel} min-h-32 items-center justify-center gap-2 text-center sm:col-span-2 sm:min-h-40 lg:col-span-1`}
			>
				<svg
					aria-hidden="true"
					width="32"
					height="32"
					viewBox="0 0 32 32"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinejoin="round"
					className="text-muted"
				>
					<path d="M27 13c0 8-11 17-11 17S5 21 5 13a11 11 0 1 1 22 0Z" />
					<circle cx="16" cy="13" r="4" />
				</svg>
				<p className="font-bold text-text">{copy.campusMap.title}</p>
				<p className="text-sm text-muted">{copy.campusMap.unavailable}</p>
			</div>
		</div>
	);
}
