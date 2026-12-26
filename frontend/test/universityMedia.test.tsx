import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import UniversityPicture from "../src/components/universities/UniversityPicture";
import {
	decodeUniversityDetail,
	decodeUniversityDirectory,
} from "../src/lib/universityCatalog";
import { resolveUniversityMedia } from "../src/lib/universityMedia";

describe("university media rendering and catalog contract", () => {
	it("decodes backdropUrl on directory summaries and university details", () => {
		const summary = {
			id: "01955555-5555-7555-8555-555555555555",
			code: "IUS",
			slug: "ius",
			name: "International University of Sarajevo",
			sector: "private",
			status: "published",
			address: "Hrasnička cesta 15",
			websiteUrl: "https://www.ius.edu.ba/",
			logoUrl: "/assets/ius/logo",
			backdropUrl: "/assets/ius/backdrop",
		};

		const directory = decodeUniversityDirectory(
			{ locale: "en", items: [summary] },
			"en",
		);
		expect(directory.items[0]?.backdropUrl).toBe("/assets/ius/backdrop");
		expect(directory.items[0]?.logoUrl).toBe("/assets/ius/logo");

		const detail = decodeUniversityDetail(
			{
				...summary,
				locale: "en",
				about: null,
				latitude: 43.821933,
				longitude: 18.309017,
				placeId: null,
				faculties: [],
			},
			"ius",
			"en",
		);
		expect(detail.backdropUrl).toBe("/assets/ius/backdrop");
	});

	it("renders <picture> sources in avif -> webp -> jpg order for extensionless backdrops", () => {
		const media = resolveUniversityMedia("/assets/ssst/backdrop", "backdrop");
		expect(media).not.toBeNull();
		if (!media) return;

		const { container } = render(
			<UniversityPicture
				media={media}
				loading="lazy"
				pictureClassName="block size-full"
				imgClassName="size-full object-cover"
			/>,
		);
		const sources = Array.from(container.querySelectorAll("picture > source"));
		expect(
			sources.map((el) => ({
				type: el.getAttribute("type"),
				srcset: el.getAttribute("srcset"),
			})),
		).toEqual([
			{ type: "image/avif", srcset: "/assets/ssst/backdrop.avif" },
			{ type: "image/webp", srcset: "/assets/ssst/backdrop.webp" },
		]);
		const img = container.querySelector("picture > img");
		expect(img?.getAttribute("src")).toBe("/assets/ssst/backdrop.jpg");
	});

	it("renders <picture> sources for extensionless logos and direct img for explicit svg logos", () => {
		const rasterLogo = resolveUniversityMedia("/assets/ius/logo", "logo");
		const svgLogo = resolveUniversityMedia("/assets/unsa/logo.svg", "logo");
		expect(rasterLogo).not.toBeNull();
		expect(svgLogo).not.toBeNull();
		if (!rasterLogo || !svgLogo) return;

		const rasterView = render(
			<UniversityPicture media={rasterLogo} loading="eager" />,
		);
		const rasterSources = Array.from(
			rasterView.container.querySelectorAll("picture > source"),
		);
		expect(rasterSources).toHaveLength(1);
		expect(rasterSources[0]?.getAttribute("type")).toBe("image/avif");
		expect(rasterSources[0]?.getAttribute("srcset")).toBe(
			"/assets/ius/logo.avif",
		);
		expect(
			rasterView.container.querySelector("picture > img")?.getAttribute("src"),
		).toBe("/assets/ius/logo.webp");

		const svgView = render(
			<UniversityPicture media={svgLogo} loading="eager" />,
		);
		expect(svgView.container.querySelectorAll("picture > source")).toHaveLength(
			0,
		);
		expect(
			svgView.container.querySelector("picture > img")?.getAttribute("src"),
		).toBe("/assets/unsa/logo.svg");
	});
});
