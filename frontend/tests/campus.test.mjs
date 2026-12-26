import assert from "node:assert/strict";
import { test } from "node:test";
import {
	campusesFor,
	directions,
	initialCampus,
} from "../src/data/campuses.ts";
import { convertOutline, loadBoundary } from "../src/lib/campusBoundary.ts";
import {
	deduplicateMapSites,
	directionsLink,
	placeLink,
} from "../src/lib/campusPins.ts";
import { east, outline, west } from "./campusFixtures.mjs";

test("only a unique, reviewed destination or confirmed primary is preselected", () => {
	assert.equal(initialCampus([]), undefined);
	assert.equal(initialCampus([east]), east);
	assert.equal(initialCampus([east, west]), undefined);
	assert.equal(initialCampus([east, { ...west, primary: true }]).id, "west");
	assert.equal(
		initialCampus([east, west].map((site) => ({ ...site, primary: true }))),
		undefined,
	);
	assert.deepEqual(campusesFor("test", [east, east, west]), [west]);
	assert.deepEqual(campusesFor("other", [east]), []);
	for (const entrance of [
		{ lat: 91, lng: 0 },
		{ lat: 0, lng: -181 },
		{ lat: NaN, lng: 2 },
		{ lat: 1, lng: "2" },
	])
		assert.deepEqual(campusesFor("test", [{ ...east, entrance }]), []);
	assert.equal(
		directions(east.entrance),
		"https://www.google.com/maps/dir/?api=1&destination=12.5%2C-30.25",
	);
});

test("verify entrances independently of outlines and preserve GeoJSON parcels and holes", async () => {
	assert.deepEqual(await loadBoundary(east), []);
	for (const change of [
		{ permission: "" },
		{ source: "" },
		{ reviewer: "" },
		{ reviewedOn: "2026-02-30" },
		{ site: "test/east" },
	]) {
		const evidence = { ...west.evidence, ...change };
		assert.deepEqual(campusesFor("test", [{ ...west, evidence }]), []);
		const point = { ...west, boundary: { ...west.boundary, evidence } };
		assert.deepEqual(campusesFor("test", [point]), [point]);
		assert.deepEqual(await loadBoundary(point), []);
	}
	const polygons = await loadBoundary(west);
	assert.deepEqual(
		polygons.map((p) => p.length),
		[2, 1],
	);
	assert.deepEqual(polygons[0][0][0], { lat: 11, lng: -40 });
	assert.deepEqual(polygons[0][1][0], { lat: 13, lng: -39 });
	assert.deepEqual(
		convertOutline(
			{
				site: outline.site,
				type: "Polygon",
				coordinates: outline.coordinates[0],
			},
			outline.site,
		),
		[polygons[0]],
	);
	assert.throws(() => convertOutline(outline, east.evidence.site));
});
test("reject invalid, open, degenerate and self-intersecting rings", () => {
	for (const ring of [
		[],
		[
			[0, 0],
			[1, 0],
			[1, 1],
			[2, 2],
		],
		[
			[0, 0],
			[1, 1],
			[2, 2],
			[0, 0],
		],
		[
			[0, 0],
			[4, 4],
			[0, 3],
			[2, 0],
			[0, 0],
		],
		[
			[0, 0],
			[1, 0],
			[1, 100],
			[0, 0],
		],
	])
		assert.throws(() =>
			convertOutline(
				{ site: outline.site, type: "Polygon", coordinates: [ring] },
				outline.site,
			),
		);
});

test("deduplicateMapSites collapses identical coordinates into one pin and keeps distinct coordinates separate", () => {
	const pins = deduplicateMapSites(
		[
			{
				id: "uni",
				name: "University of Sarajevo",
				address: "Obala Kulina bana 7/II",
				primary: true,
				entrance: { lat: 43.856571, lng: 18.4181 },
				placeId: null,
			},
			{
				id: "law",
				name: "Faculty of Law",
				entrance: { lat: 43.856571, lng: 18.4181 },
				placeId: "ChIJ_UNSA_MAIN",
			},
			{
				id: "etf",
				name: "ETF",
				entrance: { lat: 43.856089, lng: 18.398661 },
				placeId: "ChIJ_ETF",
			},
			{
				id: "fsk",
				name: "FSK",
				entrance: { lat: 43.856089, lng: 18.398661 },
				placeId: null,
			},
			{
				id: "alu",
				name: "ALU",
				entrance: { lat: 43.856059, lng: 18.417811 },
				placeId: null,
			},
			{
				id: "bad",
				name: "Invalid",
				entrance: { lat: 95, lng: 18.4 },
				placeId: null,
			},
		],
		"en",
	);
	assert.equal(pins.length, 3);
	assert.equal(pins[0].id, "uni");
	assert.equal(pins[0].primary, true);
	assert.equal(pins[0].address, "Obala Kulina bana 7/II");
	assert.equal(pins[0].placeId, "ChIJ_UNSA_MAIN");
	assert.deepEqual(pins[0].labels, [
		"University of Sarajevo",
		"Faculty of Law",
	]);
	assert.equal(
		pins[0].placeUrl,
		"https://www.google.com/maps/search/?api=1&query=University+of+Sarajevo&query_place_id=ChIJ_UNSA_MAIN",
	);
	assert.equal(
		pins[0].directionsUrl,
		"https://www.google.com/maps/dir/?api=1&destination=43.856571%2C18.4181&destination_place_id=ChIJ_UNSA_MAIN",
	);

	assert.equal(pins[1].id, "etf");
	assert.deepEqual(pins[1].labels, ["ETF", "FSK"]);
	assert.equal(pins[1].placeId, "ChIJ_ETF");
	assert.equal(
		pins[1].placeUrl,
		"https://www.google.com/maps/search/?api=1&query=ETF&query_place_id=ChIJ_ETF",
	);

	assert.equal(pins[2].id, "alu");
	assert.equal(pins[2].placeId, null);
	assert.equal(
		pins[2].placeUrl,
		"https://www.google.com/maps/search/?api=1&query=43.856059%2C18.417811",
	);
	assert.equal(
		placeLink({ lat: 43.821933, lng: 18.309017 }, " ChIJ_IUS ", "IUS"),
		"https://www.google.com/maps/search/?api=1&query=IUS&query_place_id=ChIJ_IUS",
	);
	assert.equal(
		directionsLink({ lat: 43.821933, lng: 18.309017 }, "ChIJ_IUS"),
		"https://www.google.com/maps/dir/?api=1&destination=43.821933%2C18.309017&destination_place_id=ChIJ_IUS",
	);
});
