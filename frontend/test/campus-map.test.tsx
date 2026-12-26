import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};
import CampusMap, {
	type MapSite,
} from "../src/components/universities/CampusMap";
import { buildActiveMapSite } from "../src/components/universities/CampusOverview";
import { directionsLink, type MapPin } from "../src/lib/campusPins";
import { applyTheme } from "../src/lib/theme";
import type { PublicUniversityDetail } from "../src/lib/universityCatalog";

const mapsMock = vi.hoisted(() => ({
	watchFailures: vi.fn(),
	createViewer: vi.fn(),
}));

vi.mock("../src/lib/campusMaps", () => mapsMock);

const copy = en.campusMap;
const enabledConfig = {
	enabled: true as const,
	browserKey: "test-key",
	mapId: "test-map-id",
};

const etfSite: MapSite = {
	id: "faculty-etf",
	name: "Faculty of Electrical Engineering",
	primary: true,
	entrance: { lat: 43.856089, lng: 18.398661 },
	placeId: "ChIJEtf",
};

const efsaSite: MapSite = {
	id: "faculty-efsa",
	name: "School of Economics and Business",
	primary: true,
	entrance: { lat: 43.858589, lng: 18.424719 },
	placeId: null,
};

describe("buildActiveMapSite", () => {
	const unsaUniversity: PublicUniversityDetail = {
		id: "00000000-0000-4000-8000-000000000001",
		code: "UNSA",
		slug: "unsa",
		name: "University of Sarajevo",
		locale: "en",
		sector: "public",
		status: "published",
		address: "Obala Kulina bana 7/II, 71000 Sarajevo",
		latitude: 43.856571,
		longitude: 18.4181,
		placeId: null,
		websiteUrl: "https://www.unsa.ba/",
		logoUrl: null,
		backdropUrl: null,
		about: null,
		faculties: [
			{
				id: "00000000-0000-4000-8000-000000000011",
				slug: "etf",
				name: "Faculty of Electrical Engineering",
				status: "published",
				latitude: 43.856089,
				longitude: 18.398661,
				placeId: "ChIJEtf",
				programs: [],
			},
			{
				id: "00000000-0000-4000-8000-000000000012",
				slug: "efsa",
				name: "School of Economics and Business",
				status: "published",
				latitude: 43.858589,
				longitude: 18.424719,
				placeId: null,
				programs: [],
			},
		],
	};

	const iusUniversity: PublicUniversityDetail = {
		...unsaUniversity,
		id: "00000000-0000-4000-8000-000000000002",
		code: "IUS",
		slug: "ius",
		name: "International University of Sarajevo",
		sector: "private",
		address: "Hrasnička cesta 15, 71210 Ilidža",
		latitude: 43.821933,
		longitude: 18.309017,
		placeId: "ChIJIus",
		faculties: [
			{
				id: "00000000-0000-4000-8000-000000000021",
				slug: "fens",
				name: "FENS",
				status: "published",
				latitude: 43.821933,
				longitude: 18.309017,
				placeId: "ChIJIus",
				programs: [],
			},
			{
				id: "00000000-0000-4000-8000-000000000022",
				slug: "fba",
				name: "FBA",
				status: "published",
				latitude: 43.821933,
				longitude: 18.309017,
				placeId: "ChIJIus",
				programs: [],
			},
		],
	};

	it("returns the active faculty pin for multi-location UNSA and the university pin for single-campus universities", () => {
		const etf = buildActiveMapSite(unsaUniversity, unsaUniversity.faculties[0]);
		expect(etf?.id).toBe("faculty-etf");
		expect(etf?.entrance).toEqual({ lat: 43.856089, lng: 18.398661 });
		expect(etf?.placeId).toBe("ChIJEtf");

		const efsa = buildActiveMapSite(
			unsaUniversity,
			unsaUniversity.faculties[1],
		);
		expect(efsa?.id).toBe("faculty-efsa");
		expect(efsa?.entrance).toEqual({ lat: 43.858589, lng: 18.424719 });

		const ius = buildActiveMapSite(iusUniversity, iusUniversity.faculties[1]);
		expect(ius?.id).toBe("university-ius");
		expect(ius?.entrance).toEqual({ lat: 43.821933, lng: 18.309017 });
		expect(ius?.placeId).toBe("ChIJIus");
	});
});

describe("CampusMap", () => {
	const openSpy = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		openSpy.mockReset();
		vi.stubGlobal("open", openSpy);
		document.documentElement.classList.remove("dark");
		Object.defineProperty(navigator, "onLine", {
			configurable: true,
			value: true,
		});
	});

	afterEach(() => {
		cleanup();
		document.documentElement.classList.remove("dark");
		vi.unstubAllGlobals();
	});

	it("auto-loads, opens directions on map click, omits redundant text, and reuses one viewer across UNSA faculty changes", async () => {
		let triggerOpenDirections: (() => void) | undefined;
		const viewer = {
			clear: vi.fn(),
			destroy: vi.fn(),
			getCamera: vi.fn(() => undefined),
			show: vi.fn(
				(
					_pin: MapPin,
					_outlines: unknown,
					ready: () => void,
					openDirections?: () => void,
				) => {
					triggerOpenDirections = openDirections;
					ready();
				},
			),
		};
		mapsMock.watchFailures.mockReturnValue(() => {});
		mapsMock.createViewer.mockResolvedValue(viewer);

		const { rerender } = render(
			<CampusMap
				sites={[etfSite]}
				locale="en"
				copy={copy}
				mapsConfig={enabledConfig}
			/>,
		);

		await act(async () => {
			await Promise.resolve();
			await Promise.resolve();
		});

		expect(mapsMock.createViewer).toHaveBeenCalledTimes(1);
		expect(mapsMock.createViewer).toHaveBeenLastCalledWith(
			expect.any(HTMLDivElement),
			"en",
			expect.any(AbortSignal),
			etfSite.entrance,
			{ browserKey: "test-key", mapId: "test-map-id" },
			"light",
			undefined,
		);
		expect(viewer.show).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("button", { name: copy.load })).toBeNull();
		expect(screen.queryByRole("link")).toBeNull();
		expect(
			screen.queryByText(
				copy.entrance.replace("{campus}", String(etfSite.name)),
			),
		).toBeNull();
		expect(screen.getByText(copy.clickHint)).toBeTruthy();

		triggerOpenDirections?.();
		expect(openSpy).toHaveBeenCalledWith(
			directionsLink(etfSite.entrance, etfSite.placeId),
			"_blank",
			"noopener,noreferrer",
		);

		// Switching UNSA faculty updates marker and click-to-directions without creating a second map.
		rerender(
			<CampusMap
				sites={[efsaSite]}
				locale="en"
				copy={copy}
				mapsConfig={enabledConfig}
			/>,
		);
		await act(async () => {
			await Promise.resolve();
			await Promise.resolve();
		});

		expect(mapsMock.createViewer).toHaveBeenCalledTimes(1);
		expect(viewer.show).toHaveBeenCalledTimes(2);

		openSpy.mockClear();
		triggerOpenDirections?.();
		expect(openSpy).toHaveBeenCalledWith(
			directionsLink(efsaSite.entrance, efsaSite.placeId),
			"_blank",
			"noopener,noreferrer",
		);
	});

	it("starts in dark mode without flashing light and preserves camera across theme toggles", async () => {
		document.documentElement.classList.add("dark");
		const savedCamera = {
			center: { lat: 43.8565, lng: 18.3991 },
			zoom: 16,
		};
		const darkViewer = {
			clear: vi.fn(),
			destroy: vi.fn(),
			getCamera: vi.fn(() => savedCamera),
			show: vi.fn((_pin: MapPin, _outlines: unknown, ready: () => void) => {
				ready();
			}),
		};
		const lightViewer = {
			clear: vi.fn(),
			destroy: vi.fn(),
			getCamera: vi.fn(() => savedCamera),
			show: vi.fn((_pin: MapPin, _outlines: unknown, ready: () => void) => {
				ready();
			}),
		};
		mapsMock.watchFailures.mockReturnValue(() => {});
		mapsMock.createViewer
			.mockResolvedValueOnce(darkViewer)
			.mockResolvedValueOnce(lightViewer);

		render(
			<CampusMap
				sites={[etfSite]}
				locale="en"
				copy={copy}
				mapsConfig={enabledConfig}
			/>,
		);

		await act(async () => {
			await Promise.resolve();
			await Promise.resolve();
		});

		expect(mapsMock.createViewer).toHaveBeenCalledTimes(1);
		expect(mapsMock.createViewer).toHaveBeenLastCalledWith(
			expect.any(HTMLDivElement),
			"en",
			expect.any(AbortSignal),
			etfSite.entrance,
			{ browserKey: "test-key", mapId: "test-map-id" },
			"dark",
			undefined,
		);

		await act(async () => {
			applyTheme("light");
			await Promise.resolve();
			await Promise.resolve();
		});

		expect(darkViewer.getCamera).toHaveBeenCalledTimes(1);
		expect(darkViewer.destroy).toHaveBeenCalledTimes(1);
		expect(mapsMock.createViewer).toHaveBeenCalledTimes(2);
		expect(mapsMock.createViewer).toHaveBeenLastCalledWith(
			expect.any(HTMLDivElement),
			"en",
			expect.any(AbortSignal),
			savedCamera.center,
			{ browserKey: "test-key", mapId: "test-map-id" },
			"light",
			savedCamera.zoom,
		);
		expect(lightViewer.show).toHaveBeenLastCalledWith(
			expect.objectContaining({ id: etfSite.id }),
			[],
			expect.any(Function),
			expect.any(Function),
			savedCamera,
		);
	});

	it("shows retry on recoverable errors and disables retry on permanent auth failures", async () => {
		let failAuth: (() => void) | undefined;
		const viewer = {
			clear: vi.fn(),
			destroy: vi.fn(),
			getCamera: vi.fn(() => undefined),
			show: vi.fn((_pin: MapPin, _outlines: unknown, ready: () => void) => {
				ready();
			}),
		};
		mapsMock.watchFailures.mockImplementation(
			(_locale: string, fail: () => void) => {
				failAuth = fail;
				return () => {};
			},
		);
		mapsMock.createViewer
			.mockRejectedValueOnce(new Error("Network hiccup"))
			.mockResolvedValueOnce(viewer);

		render(
			<CampusMap
				sites={[etfSite]}
				locale="en"
				copy={copy}
				mapsConfig={enabledConfig}
			/>,
		);

		await act(async () => {
			await Promise.resolve();
			await Promise.resolve();
		});

		const retry = screen.getByRole("button", { name: copy.retry });

		fireEvent.click(retry);
		await act(async () => {
			await Promise.resolve();
			await Promise.resolve();
		});

		expect(mapsMock.createViewer).toHaveBeenCalledTimes(2);
		expect(screen.queryByRole("button", { name: copy.retry })).toBeNull();

		act(() => {
			failAuth?.();
		});
		expect(screen.getByRole("status").textContent).toBe(copy.error);
		expect(screen.queryByRole("button")).toBeNull();
		expect(viewer.destroy).toHaveBeenCalledTimes(1);
	});
});
