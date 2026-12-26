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

const eastSite = { ...east, primary: true, placeId: "ChIJ_EAST_OFFICIAL" };
const westSite = {
	...west,
	primary: true,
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
};

window.renderCampus = (slug = "east", key = "uni") => {
	const sites =
		slug === "east" ? [eastSite] : slug === "west" ? [westSite] : [];
	return root.render(
		<StrictMode>
			<div className="mx-5 flex min-w-0 flex-col items-center gap-2 rounded-campus border border-sage bg-surface p-5 text-center wrap-anywhere lg:w-[328px] lg:p-6">
				<CampusMap
					key={key}
					sites={sites}
					locale={locale}
					copy={copy.campusMap}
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
