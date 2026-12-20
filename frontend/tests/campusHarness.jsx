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
const sites = [
	east,
	{
		...west,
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
	{
		...east,
		id: "long",
		name: { bs: "Test ".repeat(25), en: "Test ".repeat(25) },
	},
];
window.renderCampus = (slug = "test") =>
	root.render(
		<StrictMode>
			<div className="mx-5 flex min-w-0 flex-col items-center gap-2 rounded-campus border border-sage bg-surface p-5 text-center wrap-anywhere lg:w-[328px] lg:p-6">
				<CampusMap
					key={slug}
					sites={slug === "test" ? sites : []}
					locale={locale}
					copy={copy.campusMap}
					location=""
				/>
			</div>
		</StrictMode>,
	);
window.renderCampus();
