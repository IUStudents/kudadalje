/// <reference types="google.maps" />
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import type { Entrance } from "../data/campuses";
import type { MapPin } from "./campusPins";
import type { Locale } from "./locale";
import type { Theme } from "./theme";

export type Camera = { center: Entrance; zoom: number };

let language: Locale | undefined;
let pending: ReturnType<typeof libraries> | undefined;
let rejected = false;
const failures = new Set<() => void>();

export type CampusMapsCredentials = {
	browserKey: string;
	mapId: string;
};

function libraries() {
	return Promise.all([importLibrary("maps"), importLibrary("marker")]);
}

function load(locale: Locale, browserKey: string) {
	if (!language) {
		setOptions({
			key: browserKey.trim(),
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
	credentials: CampusMapsCredentials,
	theme: Theme = "light",
	zoom = 17,
) {
	const [{ Map: GoogleMap, Polygon }, { AdvancedMarkerElement, PinElement }] =
		await load(locale, credentials.browserKey);
	signal.throwIfAborted();
	const map = new GoogleMap(element, {
		center,
		zoom,
		mapId: credentials.mapId.trim(),
		colorScheme: theme === "dark" ? "DARK" : "LIGHT",
		gestureHandling: "cooperative",
		keyboardShortcuts: true,
		streetViewControl: false,
		mapTypeControl: false,
		clickableIcons: false,
		draggableCursor: "pointer",
	});
	let marker: google.maps.marker.AdvancedMarkerElement | undefined;
	const parcels: google.maps.Polygon[] = [];
	const cleanups: (() => void)[] = [];
	let loaded: google.maps.MapsEventListener | undefined;
	let onOpenDirections: (() => void) | undefined;
	const mapClick = map.addListener?.("click", () => {
		onOpenDirections?.();
	});
	let usable = false;

	function clear() {
		loaded?.remove();
		loaded = undefined;
		for (const cleanup of cleanups) cleanup();
		cleanups.length = 0;
		if (marker) {
			marker.map = null;
			marker = undefined;
		}
		for (const parcel of parcels) parcel.setMap(null);
		parcels.length = 0;
	}

	return {
		clear,
		getCamera(): Camera | undefined {
			const currentCenter = map.getCenter?.();
			const currentZoom = map.getZoom?.();
			if (!currentCenter || typeof currentZoom !== "number") return undefined;
			return {
				center: { lat: currentCenter.lat(), lng: currentCenter.lng() },
				zoom: currentZoom,
			};
		},
		destroy() {
			onOpenDirections = undefined;
			mapClick?.remove();
			clear();
			google.maps.event.clearInstanceListeners(map);
			element.replaceChildren();
		},
		show(
			pin: MapPin,
			outlines: Entrance[][][],
			ready: () => void,
			openDirections?: () => void,
			preservedCamera?: Camera,
		) {
			clear();
			onOpenDirections = openDirections;
			const pinGlyph =
				typeof PinElement === "function"
					? new PinElement(
							theme === "dark"
								? {
										background: "#e26d5c",
										borderColor: "#ffe1a8",
										glyphColor: "#472d30",
									}
								: {
										background: "#e26d5c",
										borderColor: "#472d30",
										glyphColor: "#fffaf0",
									},
						)
					: undefined;
			const createdMarker = new AdvancedMarkerElement({
				map,
				position: pin.position,
				title: pin.title,
				gmpClickable: true,
				...(pinGlyph ? { content: pinGlyph } : {}),
			});
			marker = createdMarker;

			if (typeof createdMarker.addListener === "function") {
				const listener = createdMarker.addListener("gmp-click", () => {
					onOpenDirections?.();
				});
				cleanups.push(() => listener.remove());
			} else if (typeof createdMarker.addEventListener === "function") {
				const handleClick = () => onOpenDirections?.();
				createdMarker.addEventListener("gmp-click", handleClick);
				cleanups.push(() =>
					createdMarker.removeEventListener("gmp-click", handleClick),
				);
			}

			if (!usable)
				loaded = google.maps.event.addListenerOnce(map, "tilesloaded", () => {
					usable = true;
					ready();
				});

			if (outlines.length > 0) {
				const bounds = new google.maps.LatLngBounds();
				bounds.extend(pin.position);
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
				if (preservedCamera) {
					map.setCenter(preservedCamera.center);
					map.setZoom(preservedCamera.zoom);
				} else {
					map.fitBounds(bounds, 30);
				}
			} else if (preservedCamera) {
				map.setCenter(preservedCamera.center);
				map.setZoom(preservedCamera.zoom);
			} else {
				map.setCenter(pin.position);
				map.setZoom(17);
			}

			if (usable) ready();
		},
	};
}
