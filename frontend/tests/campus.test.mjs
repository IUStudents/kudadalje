import assert from "node:assert/strict";
import { test } from "node:test";
import {
	campusesFor,
	directions,
	initialCampus,
} from "../src/data/campuses.ts";
import { convertOutline, loadBoundary } from "../src/lib/campusBoundary.ts";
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
