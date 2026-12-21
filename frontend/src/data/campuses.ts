import type { Locale } from "../lib/locale";

type Localized = Record<Locale, string>;
export type Entrance = { lat: number; lng: number };
type Evidence = {
	site: string; // university slug / campus ID
	source: string;
	permission: string;
	reviewedOn: string;
	reviewer: string;
	credit?: string;
};

// GeoJSON order. Use a separate dynamic import per approved site.
export type Ring = [lng: number, lat: number][];
export type Outline = { site: string } & (
	| { type: "Polygon"; coordinates: Ring[] }
	| { type: "MultiPolygon"; coordinates: Ring[][] }
);
export type Campus = {
	id: string;
	name: Localized;
	address: Localized;
	primary?: boolean;
	entrance: Entrance;
	evidence: Evidence;
	boundary?: { evidence: Evidence; load: () => Promise<Outline> };
};

// Only approved entrances belong here. See the verification inventory in GoogleMapsIntegration.md.
const inventory: Record<string, Campus[]> = {
	unsa: [],
	ius: [],
	ssst: [],
	ibu: [],
};

export function validPosition({ lat, lng }: Entrance) {
	return (
		Number.isFinite(lat) &&
		Math.abs(lat) <= 90 &&
		Number.isFinite(lng) &&
		Math.abs(lng) <= 180
	);
}

export function reviewed(evidence: Evidence, site: string) {
	const date = new Date(evidence.reviewedOn);
	return (
		evidence.site === site &&
		!!evidence.source.trim() &&
		!!evidence.permission.trim() &&
		!!evidence.reviewer.trim() &&
		Number.isFinite(date.valueOf()) &&
		date.toISOString().slice(0, 10) === evidence.reviewedOn
	);
}

export function campusesFor(slug: string, records = inventory[slug] ?? []) {
	return records.filter(
		({ id, name, address, entrance, evidence }) =>
			id.trim() &&
			records.filter((record) => record.id === id).length === 1 &&
			name.bs.trim() &&
			name.en.trim() &&
			address.bs.trim() &&
			address.en.trim() &&
			validPosition(entrance) &&
			reviewed(evidence, `${slug}/${id}`),
	);
}

export function initialCampus(sites: Campus[]) {
	if (sites.length === 1) return sites[0];
	const primary = sites.filter((site) => site.primary);
	return primary.length === 1 ? primary[0] : undefined;
}

export function directions({ lat, lng }: Entrance) {
	const url = new URL("https://www.google.com/maps/dir/");
	url.searchParams.set("api", "1");
	url.searchParams.set("destination", [lat, lng].join(","));
	return url.href;
}
