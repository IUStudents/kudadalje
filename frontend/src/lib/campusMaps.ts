/// <reference types="google.maps" />
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import type { Campus, Entrance } from "../data/campuses";
import type { Locale } from "./locale";

let language: Locale | undefined;
let pending: ReturnType<typeof libraries> | undefined;
let rejected = false;
const failures = new Set<() => void>();

function libraries() {
	return Promise.all([importLibrary("maps"), importLibrary("marker")]);
}

function load(locale: Locale) {
	if (!language) {
		setOptions({
			key: import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY.trim(),
			language: locale,
			region: "BA",
		});
		language = locale;
		const host = window as Window & { gm_authFailure?: () => void };
		const previous = host.gm_authFailure;
		host.gm_authFailure = () => {
			rejected = true;
			for (const fail of failures) fail();
			previous?.();
		};
	}
	if (!pending)
		pending = libraries().catch((error) => {
			pending = undefined;
			throw error;
		});
	return pending;
}

export function watchFailures(locale: Locale, fail: () => void) {
	if (language && language !== locale) {
		window.location.reload();
		return;
	}
	if (rejected) {
		fail();
		return;
	}
	failures.add(fail);
	return () => {
		failures.delete(fail);
	};
}

export async function createViewer(
	element: HTMLElement,
	locale: Locale,
	signal: AbortSignal,
	center: Entrance,
) {
	const [{ Map: GoogleMap, Polygon }, { AdvancedMarkerElement }] =
		await load(locale);
	signal.throwIfAborted();
	const map = new GoogleMap(element, {
		center,
		zoom: 17,
		mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID.trim(),
		gestureHandling: "cooperative",
		keyboardShortcuts: true,
		streetViewControl: false,
		mapTypeControl: false,
		clickableIcons: false,
	});
	let marker: google.maps.marker.AdvancedMarkerElement | undefined;
	const parcels: google.maps.Polygon[] = [];
	let loaded: google.maps.MapsEventListener | undefined;
	let usable = false;
	function clear() {
		loaded?.remove();
		if (marker) marker.map = null;
		for (const parcel of parcels) parcel.setMap(null);
		parcels.length = 0;
	}
	return {
		clear,
		destroy() {
			clear();
			google.maps.event.clearInstanceListeners(map);
			element.replaceChildren();
		},
		show(
			site: Campus,
			title: string,
			outlines: Entrance[][][],
			ready: () => void,
		) {
			clear();
			marker = new AdvancedMarkerElement({
				map,
				position: site.entrance,
				title,
			});
			if (!usable)
				loaded = google.maps.event.addListenerOnce(map, "tilesloaded", () => {
					usable = true;
					ready();
				});
			if (outlines.length) {
				const bounds = new google.maps.LatLngBounds();
				bounds.extend(site.entrance);
				for (const paths of outlines) {
					parcels.push(
						new Polygon({
							map,
							paths,
							clickable: false,
							strokeColor: getComputedStyle(element)
								.getPropertyValue("--color-muted")
								.trim(),
							strokeWeight: 2,
							fillColor: getComputedStyle(element)
								.getPropertyValue("--color-accent")
								.trim(),
							fillOpacity: 0.24,
						}),
					);
					for (const ring of paths)
						for (const point of ring) bounds.extend(point);
				}
				map.fitBounds(bounds, 30);
			} else {
				map.setCenter(site.entrance);
				map.setZoom(17);
			}
			if (usable) ready();
		},
	};
}
