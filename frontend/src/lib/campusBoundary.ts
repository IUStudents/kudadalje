import {
	type Campus,
	type Entrance,
	type Outline,
	type Ring,
	reviewed,
	validPosition,
} from "../data/campuses.ts";

type Point = Ring[number];
function turn([x, y]: Point, [u, v]: Point, [a, b]: Point) {
	return (u - x) * (b - y) - (v - y) * (a - x);
}

function intersects(a: Point, b: Point, c: Point, d: Point) {
	return (
		([0, 1] as const).every(
			(axis) =>
				Math.max(a[axis], b[axis]) >= Math.min(c[axis], d[axis]) &&
				Math.max(c[axis], d[axis]) >= Math.min(a[axis], b[axis]),
		) &&
		turn(a, b, c) * turn(a, b, d) <= 0 &&
		turn(c, d, a) * turn(c, d, b) <= 0
	);
}

function segmentsOf(ring: Ring) {
	return ring
		.slice(1)
		.map((end, index) => [ring[index] as Point, end] as const);
}

function contains(edges: ReturnType<typeof segmentsOf>, [x, y]: Point) {
	const crossings = edges.filter(
		([[a, b], [c, d]]) =>
			b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b),
	);
	return crossings.length % 2 === 1;
}

function paths(rings: Ring[]): Entrance[][] {
	if (!rings.length) throw new Error("Missing exterior");
	const previous: ReturnType<typeof segmentsOf>[] = [];
	return rings.map((ring, index) => {
		const start = ring[0],
			end = ring.at(-1);
		if (
			!start ||
			!end ||
			ring.length < 4 ||
			start[0] !== end[0] ||
			start[1] !== end[1]
		)
			throw new Error("Open ring");
		const segments = segmentsOf(ring);
		let area = 0;
		for (const [i, [a, b]] of segments.entries()) {
			if (
				!validPosition({ lng: a[0], lat: a[1] }) ||
				(a[0] === b[0] && a[1] === b[1])
			)
				throw new Error("Invalid vertex");
			area += turn(start, a, b);
			if (
				segments.some(
					([c, d], j) =>
						j > i + 1 &&
						!(i === 0 && j === segments.length - 1) &&
						intersects(a, b, c, d),
				) ||
				previous.some((other) => other.some(([c, d]) => intersects(a, b, c, d)))
			)
				throw new Error("Crossed ring");
		}
		if (!area) throw new Error("Empty ring");
		// A hole must be strictly inside its exterior, outside other holes.
		for (const [i, other] of previous.entries()) {
			if (
				i === 0
					? !contains(other, start)
					: contains(other, start) ||
						other.some(([point]) => contains(segments, point))
			)
				throw new Error("Misplaced hole");
		}
		previous.push(segments);
		const points = ring.slice(0, -1).map(([lng, lat]) => ({ lat, lng }));
		// Maps requires opposite winding for holes.
		return area > 0 === (index === 0) ? points : points.reverse();
	});
}

export function convertOutline(outline: Outline, site: string) {
	if (outline.site !== site || !outline.coordinates.length)
		throw new Error("Missing or mismatched outline");
	return outline.type === "Polygon"
		? [paths(outline.coordinates)]
		: outline.coordinates.map(paths);
}

export async function loadBoundary(site: Campus) {
	const { boundary, evidence } = site;
	if (!boundary || !reviewed(boundary.evidence, evidence.site)) return [];
	return convertOutline(await boundary.load(), evidence.site);
}
