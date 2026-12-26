import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import bs from "../content/locale/bs/universityDetail.json";
import en from "../content/locale/en/universityDetail.json";
import CampusMap from "../src/components/universities/CampusMap";
import "../src/styles/global.css";
import { east, west } from "./campusFixtures.mjs";

const root = createRoot(document.getElementById("root"));
const locale = document.documentElement.lang;
const copy = locale === "bs" ? bs : en;
const multiSites = [
	{ ...east, primary: true, placeId: "ChIJ_EAST_OFFICIAL" },
	{
		...east,
		id: "east-shared",
		name: { bs: "Istok Fakultet 2", en: "East Faculty 2" },
		placeId: null,
	},
	{
		...west,
		placeId: "ChIJ_WEST_OFFICIAL",
		boundary: {
			...west.boundary,
			load: async () => {
				if (window.delayOutline)
					await new Promise((resolve) => {
						window.releaseOutline = resolve;
					});
				return west.boundary.load();
			},
		},
	},
];
const singleSharedSites = [
	{ ...east, primary: true, placeId: "ChIJ_EAST_OFFICIAL" },
	{
		...east,
		id: "east-faculty-a",
		name: { bs: "Fakultet A", en: "Faculty A" },
	},
	{
		...east,
		id: "east-faculty-b",
		name: { bs: "Fakultet B", en: "Faculty B" },
	},
];
window.renderCampus = (slug = "test") => {
	const sites =
		slug === "test" ? multiSites : slug === "single" ? singleSharedSites : [];
	return root.render(
		<StrictMode>
			<div className="mx-5 flex min-w-0 flex-col items-center gap-2 rounded-campus border border-sage bg-surface p-5 text-center wrap-anywhere lg:w-[328px] lg:p-6">
				<CampusMap
					key={slug}
					sites={sites}
					locale={locale}
					copy={copy.campusMap}
					location=""
					mapsConfig={{
						enabled: true,
						browserKey: "fixture",
						mapId: "test",
					}}
				/>
			</div>
		</StrictMode>,
	);
};
window.renderCampus();
