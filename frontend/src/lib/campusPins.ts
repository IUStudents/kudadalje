import {
	type Campus,
	directions,
	type Entrance,
	validPosition,
} from "../data/campuses.ts";
import type { Locale } from "./locale";

export type MapSite = {
	id: string;
	name: string | Record<Locale, string>;
	address?: string | Record<Locale, string> | null;
	primary?: boolean;
	entrance: Entrance;
	placeId?: string | null;
	evidence?: Campus["evidence"];
	boundary?: Campus["boundary"];
};

export type MapPin = {
	id: string;
	position: Entrance;
	title: string;
	labels: string[];
	address: string | null;
	placeId: string | null;
	primary: boolean;
	placeUrl: string;
	directionsUrl: string;
	credit?: string;
	sites: MapSite[];
};

export function textForLocale(
	value: string | Record<Locale, string> | null | undefined,
	locale: Locale,
): string {
	if (!value) return "";
	return typeof value === "string" ? value : value[locale];
}

export function coordinateKey({ lat, lng }: Entrance): string {
	return `${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function placeLink(
	position: Entrance,
	placeId?: string | null,
	queryLabel?: string,
): string {
	const url = new URL("https://www.google.com/maps/search/");
	url.searchParams.set("api", "1");
	const trimmedPlaceId = placeId?.trim();
	const trimmedLabel = queryLabel?.trim();
	if (trimmedPlaceId) {
		url.searchParams.set(
			"query",
			trimmedLabel || `${position.lat},${position.lng}`,
		);
		url.searchParams.set("query_place_id", trimmedPlaceId);
	} else {
		url.searchParams.set("query", `${position.lat},${position.lng}`);
	}
	return url.href;
}

export function directionsLink(
	position: Entrance,
	placeId?: string | null,
): string {
	const url = new URL(directions(position));
	const trimmedPlaceId = placeId?.trim();
	if (trimmedPlaceId) {
		url.searchParams.set("destination_place_id", trimmedPlaceId);
	}
	return url.href;
}

type PinAccumulator = {
	id: string;
	position: Entrance;
	title: string;
	labels: string[];
	address: string | null;
	placeId: string | null;
	primary: boolean;
	credit?: string;
	sites: MapSite[];
};

export function deduplicateMapSites(
	sites: MapSite[],
	locale: Locale,
): MapPin[] {
	const groups = new Map<string, PinAccumulator>();

	for (const site of sites) {
		if (!validPosition(site.entrance)) continue;
		const key = coordinateKey(site.entrance);
		const name = textForLocale(site.name, locale).trim();
		const address = textForLocale(site.address, locale).trim() || null;
		const placeId = site.placeId?.trim() || null;
		const credit = site.evidence?.credit?.trim() || undefined;
		const existing = groups.get(key);

		if (!existing) {
			groups.set(key, {
				id: site.id,
				position: site.entrance,
				title: name,
				labels: name ? [name] : [],
				address,
				placeId,
				primary: site.primary === true,
				credit,
				sites: [site],
			});
			continue;
		}

		existing.sites.push(site);
		if (site.primary && !existing.primary) {
			existing.primary = true;
			existing.id = site.id;
			if (name) {
				existing.title = name;
				existing.labels = [
					name,
					...existing.labels.filter((label) => label !== name),
				];
			}
			if (address) existing.address = address;
			if (placeId) existing.placeId = placeId;
		} else {
			if (name && !existing.labels.includes(name)) {
				existing.labels.push(name);
				if (!existing.title) existing.title = name;
			}
			if (!existing.address && address) existing.address = address;
			if (!existing.placeId && placeId) existing.placeId = placeId;
		}
		if (!existing.credit && credit) existing.credit = credit;
	}

	return Array.from(groups.values(), (pin) => ({
		...pin,
		placeUrl: placeLink(pin.position, pin.placeId, pin.title),
		directionsUrl: directionsLink(pin.position, pin.placeId),
	}));
}
