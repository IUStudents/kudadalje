import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};
import CampusOverview from "../src/components/universities/CampusOverview";
import type { PublicUniversityDetail } from "../src/lib/universityCatalog";

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({
		useSearch: () => undefined,
	}),
}));

function makeUniversity(
	slug: string,
	logoUrl: string | null,
): PublicUniversityDetail {
	return {
		id: "00000000-0000-4000-8000-000000000001",
		code: slug.toUpperCase(),
		slug,
		name: slug.toUpperCase(),
		locale: "en",
		sector: slug === "unsa" ? "public" : "private",
		status: "published",
		address: "Sarajevo",
		latitude: 43.856571,
		longitude: 18.4181,
		placeId: null,
		websiteUrl: "https://example.org/",
		logoUrl,
		backdropUrl: null,
		about: null,
		faculties: [],
	};
}

describe("CampusOverview dark-mode logo backgrounds", () => {
	afterEach(() => {
		cleanup();
	});

	it("renders a full-height dark-mode white rounded-campus box for IBU centered without shrinking and removes it if the image fails", () => {
		const { container } = render(
			<CampusOverview
				university={makeUniversity("ibu", "/assets/ibu/logo")}
				locale="en"
				copy={en}
				mapsConfig={{ enabled: false }}
			/>,
		);
		const frame = container.querySelector('[data-logo-frame="ibu"]');
		expect(frame?.className).toContain("rounded-campus");
		expect(frame?.className).toContain("in-[.dark]:bg-white");
		expect(frame?.className).toContain("sm:h-full");
		expect(frame?.className).not.toContain("self-start");
		expect(frame?.className).not.toContain("in-[.dark]:p-");
		expect(container.querySelector("picture")?.className).toContain(
			"sm:aspect-square",
		);
		expect(container.querySelector('[data-logo-backdrop="unsa"]')).toBeNull();

		const img = container.querySelector("img");
		expect(img).toBeTruthy();
		if (img) fireEvent.error(img);
		expect(frame?.className).not.toContain("in-[.dark]:bg-white");
	});

	it("renders a dark-mode inner white circle strictly behind the UNSA SVG seal and removes it if the image fails", () => {
		const { container } = render(
			<CampusOverview
				university={makeUniversity("unsa", "/assets/unsa/logo.svg")}
				locale="en"
				copy={en}
				mapsConfig={{ enabled: false }}
			/>,
		);
		const frame = container.querySelector('[data-logo-frame="unsa"]');
		expect(frame?.className).toContain("self-center");
		expect(frame?.className).not.toContain("in-[.dark]:bg-white");

		const backdrop = container.querySelector('[data-logo-backdrop="unsa"]');
		expect(backdrop).toBeTruthy();
		expect(backdrop?.className).toContain("inset-[1%]");
		expect(backdrop?.className).toContain("rounded-full");
		expect(backdrop?.className).toContain("bg-white");
		expect(backdrop?.className).toContain("in-[.dark]:block");
		expect(backdrop?.parentElement?.className).toContain("aspect-square");

		const img = container.querySelector("img");
		expect(img).toBeTruthy();
		if (img) fireEvent.error(img);
		expect(container.querySelector('[data-logo-backdrop="unsa"]')).toBeNull();
	});

	it("leaves IUS and SSST without extra dark-mode white backdrops", () => {
		for (const [slug, logoUrl] of [
			["ius", "/assets/ius/logo"],
			["ssst", "/assets/ssst/logo.svg"],
		] as const) {
			const { container, unmount } = render(
				<CampusOverview
					university={makeUniversity(slug, logoUrl)}
					locale="en"
					copy={en}
					mapsConfig={{ enabled: false }}
				/>,
			);
			const frame = container.querySelector(`[data-logo-frame="${slug}"]`);
			expect(frame?.className).toContain("self-center");
			expect(frame?.className).not.toContain("in-[.dark]:bg-white");
			expect(container.querySelector('[data-logo-backdrop="unsa"]')).toBeNull();
			unmount();
		}
	});
});
