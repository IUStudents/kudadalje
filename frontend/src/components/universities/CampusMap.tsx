import { useEffect, useMemo, useRef, useState } from "react";
import type { Campus, Entrance } from "../../data/campuses";
import type { Camera, createViewer } from "../../lib/campusMaps";
import type { CampusMapsConfig } from "../../lib/campusMapsConfig";
import {
	deduplicateMapSites,
	type MapPin,
	type MapSite,
} from "../../lib/campusPins";
import type { Locale, Translations } from "../../lib/locale";
import { getTheme, subscribeTheme, type Theme } from "../../lib/theme";

export type { MapPin, MapSite };

type Copy = Translations<"universityDetail">["universityDetail"]["campusMap"];
type Props = {
	sites: MapSite[];
	locale: Locale;
	copy: Copy;
	mapsConfig?: CampusMapsConfig;
};
type Viewer = Awaited<ReturnType<typeof createViewer>>;
type State = "idle" | "loading" | "ready" | "error" | "blocked";

const focus =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

function LocationPin() {
	return (
		<svg
			aria-hidden="true"
			width="32"
			height="32"
			viewBox="0 0 32 32"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinejoin="round"
			className="text-muted"
		>
			<path d="M27 13c0 8-11 17-11 17S5 21 5 13a11 11 0 1 1 22 0Z" />
			<circle cx="16" cy="13" r="4" />
		</svg>
	);
}

function messageFor(state: State, copy: Copy, enabled: boolean) {
	if (!enabled) return copy.unavailable;
	if (state === "blocked" || state === "error") return copy.error;
	return state === "idle" ? copy.notice : copy[state];
}

function openDirections(destination: MapPin) {
	window.open(destination.directionsUrl, "_blank", "noopener,noreferrer");
}

export default function CampusMap({ sites, locale, copy, mapsConfig }: Props) {
	const enabled = mapsConfig?.enabled === true;
	const browserKey = mapsConfig?.enabled ? mapsConfig.browserKey : "";
	const mapId = mapsConfig?.enabled ? mapsConfig.mapId : "";
	const pins = useMemo(
		() => deduplicateMapSites(sites, locale),
		[sites, locale],
	);
	const primaryPin = useMemo(
		() => pins.find((pin) => pin.primary) ?? pins[0],
		[pins],
	);
	const [state, setState] = useState<State>(() =>
		enabled && primaryPin ? "loading" : "idle",
	);
	const [theme, setTheme] = useState<Theme | undefined>(undefined);
	const [outlined, setOutlined] = useState(false);
	const active =
		enabled && !!primaryPin && (state === "loading" || state === "ready");
	const canvas = useRef<HTMLDivElement>(null);
	const viewer = useRef<Viewer | undefined>(undefined);
	const viewerTheme = useRef<Theme | undefined>(undefined);
	const viewerPinId = useRef<string | undefined>(undefined);

	const credits = useMemo(() => {
		const seen = new Set<string>();
		const list: string[] = [];
		for (const pin of pins) {
			if (pin.credit && !seen.has(pin.credit)) {
				seen.add(pin.credit);
				list.push(pin.credit);
			}
		}
		return list;
	}, [pins]);

	const boundaryCredits = useMemo(() => {
		const seen = new Set<string>();
		const list: string[] = [];
		for (const pin of pins) {
			for (const site of pin.sites) {
				const credit = site.boundary?.evidence.credit?.trim();
				if (credit && !seen.has(credit)) {
					seen.add(credit);
					list.push(credit);
				}
			}
		}
		return list;
	}, [pins]);

	useEffect(() => {
		setTheme(getTheme());
		return subscribeTheme(() => setTheme(getTheme()));
	}, []);

	useEffect(() => {
		if (enabled && primaryPin && state === "idle") {
			setState("loading");
		}
	}, [enabled, primaryPin, state]);

	useEffect(() => {
		if (!active) return;
		return () => {
			viewer.current?.destroy();
			viewer.current = undefined;
			viewerTheme.current = undefined;
			viewerPinId.current = undefined;
		};
	}, [active]);

	useEffect(() => {
		const element = canvas.current;
		if (!element || !primaryPin || !active || !enabled || !theme) return;
		const controller = new AbortController();
		const { signal } = controller;
		let unsubscribe: (() => void) | undefined;
		const timer = window.setTimeout(() => fail(false), 10000);
		function finish(next: State) {
			window.clearTimeout(timer);
			setState(next);
		}
		function fail(permanent: boolean) {
			if (signal.aborted) return;
			controller.abort();
			finish(permanent ? "blocked" : "error");
		}
		async function display(
			destination: MapPin,
			container: HTMLDivElement,
			activeTheme: Theme,
		) {
			if (!navigator.onLine) return fail(false);
			const maps = await import("../../lib/campusMaps");
			signal.throwIfAborted();
			unsubscribe = maps.watchFailures(locale, () => fail(true));
			if (!unsubscribe) return;

			const boundarySites = destination.sites.filter(
				(site) => site.boundary && site.evidence,
			);
			const outlines: Entrance[][][] =
				boundarySites.length > 0
					? (
							await Promise.all(
								boundarySites.map((site) =>
									import("../../lib/campusBoundary")
										.then((module) => module.loadBoundary(site as Campus))
										.catch(() => [] as Entrance[][][]),
								),
							)
						).flat()
					: [];
			signal.throwIfAborted();

			// Google Maps colorScheme can only be set at Map construction time.
			// Recreate the viewer on theme changes while preserving the user's pan/zoom for the same pin.
			let preservedCamera: Camera | undefined;
			if (viewer.current && viewerTheme.current !== activeTheme) {
				if (viewerPinId.current === destination.id) {
					preservedCamera = viewer.current.getCamera();
				}
				viewer.current.destroy();
				viewer.current = undefined;
				viewerTheme.current = undefined;
			}

			const instance =
				viewer.current ??
				(await maps.createViewer(
					container,
					locale,
					signal,
					preservedCamera?.center ?? destination.position,
					{ browserKey, mapId },
					activeTheme,
					preservedCamera?.zoom,
				));
			if (signal.aborted) {
				instance.destroy();
				return;
			}
			viewer.current = instance;
			viewerTheme.current = activeTheme;
			viewerPinId.current = destination.id;
			instance.show(
				destination,
				outlines,
				() => {
					if (signal.aborted) return;
					setOutlined(outlines.length > 0);
					finish("ready");
				},
				() => openDirections(destination),
				preservedCamera,
			);
		}
		display(primaryPin, element, theme).catch((error: unknown) => {
			const code =
				error && typeof error === "object" && "code" in error
					? error.code
					: undefined;
			fail(
				code === "OVER_QUERY_LIMIT" ||
					code === "REQUEST_DENIED" ||
					code === "RESOURCE_EXHAUSTED" ||
					code === "PERMISSION_DENIED",
			);
		});
		return () => {
			controller.abort();
			window.clearTimeout(timer);
			unsubscribe?.();
			viewer.current?.clear();
		};
	}, [primaryPin, locale, active, enabled, browserKey, mapId, theme]);

	if (!primaryPin)
		return (
			<>
				<LocationPin />
				<p className="font-bold text-text">{copy.title}</p>
				<p className="text-sm text-muted">{copy.unavailable}</p>
			</>
		);

	const loading = state === "loading";
	const ready = state === "ready";
	const error = state === "error";

	return (
		<>
			<p className="font-bold text-text">{copy.title}</p>
			{credits.map((credit) => (
				<small key={credit}>{credit}</small>
			))}
			<div
				data-campus={primaryPin.id}
				className={`relative flex w-full flex-col items-center justify-center gap-3 overflow-hidden ${enabled ? "min-h-60 rounded-leaf bg-bg p-3 sm:min-h-70 lg:min-h-60" : ""}`}
			>
				<div className={`absolute inset-0 ${ready ? "" : "invisible"}`}>
					<div className="size-full" ref={canvas} />
				</div>
				{enabled && !ready && <LocationPin />}
				<p role="status" className={ready ? "sr-only" : "text-sm text-muted"}>
					{messageFor(state, copy, enabled)}
				</p>
				{enabled && error && (
					<button
						type="button"
						aria-disabled={loading}
						onClick={() => {
							if (!loading) setState("loading");
						}}
						className={`min-h-11 cursor-pointer rounded-leaf bg-btn-primary-bg px-4 py-2 font-bold text-btn-primary-text hover:underline aria-disabled:cursor-wait ${focus}`}
					>
						{copy.retry}
					</button>
				)}
			</div>
			{ready &&
				outlined &&
				boundaryCredits.map((credit) => <small key={credit}>{credit}</small>)}
			{ready && <p className="text-xs text-muted">{copy.clickHint}</p>}
		</>
	);
}
