/// <reference types="google.maps" />
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import type { Entrance } from "../data/campuses";
import type { MapPin } from "./campusPins";
import type { Locale } from "./locale";

let language: Locale | undefined;
let pending: ReturnType<typeof libraries> | undefined;
let rejected = false;
const failures = new Set<() => void>();

const RED_PIN_BACKGROUND = "#EA4335";
const RED_PIN_BORDER = "#B31412";
const RED_PIN_GLYPH = "#FFFFFF";
const HOVER_CLOSE_DELAY_MS = 220;

export type CampusMapsCredentials = {
	browserKey: string;
	mapId: string;
};

export type MapInfoLabels = {
	openInMaps: string;
	newTab: string;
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

function pinAddressDisplay(pin: MapPin): string {
	return (
		pin.address ||
		`${pin.position.lat.toFixed(5)}, ${pin.position.lng.toFixed(5)}`
	);
}

function buildInfoContent(
	pin: MapPin,
	totalPins: number,
	labels: MapInfoLabels,
	onEnter: () => void,
	onLeave: () => void,
): HTMLDivElement {
	const wrapper = document.createElement("div");
	wrapper.dataset.pinInfo = pin.id;
	wrapper.className =
		"max-w-[240px] space-y-1 text-left text-sm text-[#1f1f1f]";
	wrapper.addEventListener("mouseenter", onEnter);
	wrapper.addEventListener("mouseleave", onLeave);

	const showSecondary =
		pin.primary && totalPins > 1
			? pin.labels.filter((label) => label !== pin.title)
			: [];

	if (!pin.primary && pin.labels.length > 1) {
		const list = document.createElement("ul");
		list.className =
			"max-h-24 space-y-0.5 overflow-y-auto font-semibold leading-snug text-[#1f1f1f]";
		for (const label of pin.labels) {
			const item = document.createElement("li");
			item.textContent = label;
			list.append(item);
		}
		wrapper.append(list);
	} else {
		const heading = document.createElement("p");
		heading.className = "font-semibold leading-snug text-[#1f1f1f]";
		heading.textContent = pin.title;
		wrapper.append(heading);
		if (showSecondary.length > 0) {
			const list = document.createElement("ul");
			list.className =
				"max-h-24 space-y-0.5 overflow-y-auto text-xs text-[#444444]";
			for (const label of showSecondary) {
				const item = document.createElement("li");
				item.textContent = label;
				list.append(item);
			}
			wrapper.append(list);
		}
	}

	const address = document.createElement("p");
	address.dataset.pinAddress = "true";
	address.className = "text-xs text-[#444444]";
	address.textContent = pinAddressDisplay(pin);
	wrapper.append(address);

	const anchor = document.createElement("a");
	anchor.href = pin.placeUrl;
	anchor.target = "_blank";
	anchor.rel = "noopener noreferrer";
	anchor.className =
		"inline-flex items-center gap-1 pt-0.5 text-xs font-bold text-[#1a73e8] underline underline-offset-2 hover:text-[#1558b0] focus-visible:outline-2 focus-visible:outline-offset-2";
	anchor.textContent = labels.openInMaps;

	const arrow = document.createElement("span");
	arrow.setAttribute("aria-hidden", "true");
	arrow.textContent = "↗";
	anchor.append(" ", arrow);

	const sr = document.createElement("span");
	sr.className = "sr-only";
	sr.textContent = ` (${labels.newTab})`;
	anchor.append(sr);

	wrapper.append(anchor);
	return wrapper;
}

export async function createViewer(
	element: HTMLElement,
	locale: Locale,
	signal: AbortSignal,
	center: Entrance,
	credentials: CampusMapsCredentials,
) {
	const [
		{ Map: GoogleMap, InfoWindow, Polygon },
		{ AdvancedMarkerElement, PinElement },
	] = await load(locale, credentials.browserKey);
	signal.throwIfAborted();
	const map = new GoogleMap(element, {
		center,
		zoom: 17,
		mapId: credentials.mapId.trim(),
		gestureHandling: "cooperative",
		keyboardShortcuts: true,
		streetViewControl: false,
		mapTypeControl: false,
		clickableIcons: false,
	});
	const infoWindow = InfoWindow ? new InfoWindow() : undefined;
	const markers: google.maps.marker.AdvancedMarkerElement[] = [];
	const parcels: google.maps.Polygon[] = [];
	const cleanups: (() => void)[] = [];
	let loaded: google.maps.MapsEventListener | undefined;
	let usable = false;
	let closeTimer: number | undefined;
	let pinnedMarker: google.maps.marker.AdvancedMarkerElement | undefined;
	let activeMarker: google.maps.marker.AdvancedMarkerElement | undefined;

	function cancelClose() {
		if (closeTimer !== undefined) {
			window.clearTimeout(closeTimer);
			closeTimer = undefined;
		}
	}

	function closeInfo() {
		cancelClose();
		pinnedMarker = undefined;
		activeMarker = undefined;
		infoWindow?.close();
	}

	const mapClickListener = map.addListener?.("click", () => {
		closeInfo();
	});
	const infoCloseListener = infoWindow?.addListener?.("closeclick", () => {
		pinnedMarker = undefined;
		activeMarker = undefined;
		cancelClose();
	});

	function clear() {
		loaded?.remove();
		closeInfo();
		for (const cleanup of cleanups) cleanup();
		cleanups.length = 0;
		for (const marker of markers) marker.map = null;
		markers.length = 0;
		for (const parcel of parcels) parcel.setMap(null);
		parcels.length = 0;
	}

	return {
		clear,
		destroy() {
			clear();
			mapClickListener?.remove();
			infoCloseListener?.remove();
			google.maps.event.clearInstanceListeners(map);
			element.replaceChildren();
		},
		show(
			pins: MapPin[],
			outlines: Entrance[][][],
			labels: MapInfoLabels,
			ready: () => void,
		) {
			clear();
			const firstPin = pins[0];
			if (!firstPin) {
				ready();
				return;
			}

			for (const pin of pins) {
				const pinGlyph = PinElement
					? new PinElement({
							background: RED_PIN_BACKGROUND,
							borderColor: RED_PIN_BORDER,
							glyphColor: RED_PIN_GLYPH,
						})
					: undefined;
				const addressText = pinAddressDisplay(pin);
				const markerTitle = pin.title
					? `${pin.title} — ${addressText}`
					: addressText;
				const marker = new AdvancedMarkerElement({
					map,
					position: pin.position,
					title: markerTitle,
					...(pinGlyph ? { content: pinGlyph } : {}),
					gmpClickable: true,
				});
				markers.push(marker);

				const scheduleClose = () => {
					if (pinnedMarker === marker) return;
					cancelClose();
					closeTimer = window.setTimeout(() => {
						if (activeMarker === marker && pinnedMarker !== marker) {
							infoWindow?.close();
							activeMarker = undefined;
						}
					}, HOVER_CLOSE_DELAY_MS);
				};

				const openPopup = (lock: boolean) => {
					cancelClose();
					if (lock) pinnedMarker = marker;
					else if (activeMarker === marker) return;
					else if (pinnedMarker && pinnedMarker !== marker) {
						pinnedMarker = undefined;
					}
					if (!infoWindow) return;
					const content = buildInfoContent(
						pin,
						pins.length,
						labels,
						cancelClose,
						scheduleClose,
					);
					activeMarker = marker;
					infoWindow.setContent(content);
					infoWindow.open({
						map,
						anchor: marker,
						shouldFocus: lock,
					});
				};

				const handleEnter = () => openPopup(false);
				const handleLeave = () => scheduleClose();
				const handleClick = () => openPopup(true);

				const hoverTargets: EventTarget[] = [];
				if (pinGlyph && typeof pinGlyph.addEventListener === "function") {
					hoverTargets.push(pinGlyph);
				}
				if (
					typeof marker.addEventListener === "function" &&
					!hoverTargets.includes(marker)
				) {
					hoverTargets.push(marker);
				}
				for (const target of hoverTargets) {
					target.addEventListener("mouseenter", handleEnter);
					target.addEventListener("mouseleave", handleLeave);
					cleanups.push(() => {
						target.removeEventListener("mouseenter", handleEnter);
						target.removeEventListener("mouseleave", handleLeave);
					});
				}
				if (typeof marker.addEventListener === "function") {
					marker.addEventListener("gmp-click", handleClick);
					cleanups.push(() => {
						marker.removeEventListener("gmp-click", handleClick);
					});
				}
			}

			if (!usable)
				loaded = google.maps.event.addListenerOnce(map, "tilesloaded", () => {
					usable = true;
					ready();
				});

			if (outlines.length > 0 || pins.length > 1) {
				const bounds = new google.maps.LatLngBounds();
				for (const pin of pins) bounds.extend(pin.position);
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
				map.fitBounds(bounds, 40);
			} else {
				map.setCenter(firstPin.position);
				map.setZoom(17);
			}

			if (usable) ready();
		},
	};
}
