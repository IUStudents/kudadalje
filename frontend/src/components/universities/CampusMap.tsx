import { useEffect, useMemo, useRef, useState } from "react";
import type { Campus, Entrance } from "../../data/campuses";
import type { createViewer } from "../../lib/campusMaps";
import type { CampusMapsConfig } from "../../lib/campusMapsConfig";
import {
	deduplicateMapSites,
	type MapPin,
	type MapSite,
} from "../../lib/campusPins";
import type { Locale, Translations } from "../../lib/locale";

export type { MapPin, MapSite };

type Copy = Translations<"universityDetail">["universityDetail"]["campusMap"];
type Props = {
	sites: MapSite[];
	locale: Locale;
	copy: Copy;
	location: string;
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

export default function CampusMap({
	sites,
	locale,
	copy,
	location,
	mapsConfig,
}: Props) {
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
	const [state, setState] = useState<State>("idle");
	const [outlined, setOutlined] = useState(false);
	const active = state === "loading" || state === "ready";
	const canvas = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const link = useRef<HTMLAnchorElement>(null);
	const viewer = useRef<Viewer | undefined>(undefined);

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
		if (!active) return;
		return () => {
			viewer.current?.destroy();
			viewer.current = undefined;
		};
	}, [active]);

	useEffect(() => {
		const element = canvas.current;
		if (!element || !primaryPin || !active || !enabled) return;
		const controller = new AbortController();
		const { signal } = controller;
		let unsubscribe: (() => void) | undefined;
		const timer = window.setTimeout(() => fail(false), 10000);
		function finish(next: State) {
			window.clearTimeout(timer);
			if (
				(next !== "error" && button.current === document.activeElement) ||
				element?.contains(document.activeElement)
			) {
				link.current?.focus({ preventScroll: true });
			}
			setState(next);
		}
		function fail(permanent: boolean) {
			if (signal.aborted) return;
			controller.abort();
			finish(permanent ? "blocked" : "error");
		}
		async function display(
			destinations: MapPin[],
			initialCenter: Entrance,
			container: HTMLDivElement,
		) {
			if (!navigator.onLine) return fail(false);
			const maps = await import("../../lib/campusMaps");
			signal.throwIfAborted();
			unsubscribe = maps.watchFailures(locale, () => fail(true));
			if (!unsubscribe) return;

			const boundarySites = destinations.flatMap((pin) =>
				pin.sites.filter((site) => site.boundary && site.evidence),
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

			const instance =
				viewer.current ??
				(await maps.createViewer(container, locale, signal, initialCenter, {
					browserKey,
					mapId,
				}));
			if (signal.aborted) {
				instance.destroy();
				return;
			}
			viewer.current = instance;
			instance.show(
				destinations,
				outlines,
				{
					openInMaps: copy.openInMaps,
					newTab: copy.newTab,
				},
				() => {
					if (signal.aborted) return;
					setOutlined(outlines.length > 0);
					finish("ready");
				},
			);
		}
		display(pins, primaryPin.position, element).catch((error: unknown) => {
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
	}, [
		pins,
		primaryPin,
		locale,
		active,
		enabled,
		browserKey,
		mapId,
		copy.openInMaps,
		copy.newTab,
	]);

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
	const error = state === "error" || state === "blocked";
	const subtitle =
		pins.length === 1
			? copy.entrance.replace("{campus}", primaryPin.title)
			: copy.locationsCount.replace("{count}", String(pins.length));

	return (
		<>
			<p className="font-bold text-text">{copy.title}</p>
			<p className="text-sm text-muted">{subtitle}</p>
			{primaryPin.address && primaryPin.address !== location && (
				<p>{primaryPin.address}</p>
			)}
			{credits.map((credit) => (
				<small key={credit}>{credit}</small>
			))}
			<div
				className={`relative flex w-full flex-col items-center justify-center gap-3 ${enabled ? "min-h-60 rounded-leaf bg-bg p-3 sm:min-h-70 lg:min-h-60" : ""}`}
			>
				<div className={`absolute inset-0 ${ready ? "" : "invisible"}`}>
					<div className="size-full" ref={canvas} />
				</div>
				{enabled && !ready && <LocationPin />}
				<p role="status" className={ready ? "sr-only" : "text-sm text-muted"}>
					{messageFor(state, copy, enabled)}
				</p>
				{enabled && !ready && state !== "blocked" && (
					<button
						type="button"
						ref={button}
						aria-disabled={loading}
						onClick={() => {
							if (!loading) setState("loading");
						}}
						className={`min-h-11 cursor-pointer rounded-leaf bg-btn-primary-bg px-4 py-2 font-bold text-btn-primary-text hover:underline aria-disabled:cursor-wait ${focus}`}
					>
						{error ? copy.retry : copy.load}
					</button>
				)}
			</div>
			{ready &&
				outlined &&
				boundaryCredits.map((credit) => <small key={credit}>{credit}</small>)}
			<a
				ref={link}
				className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted underline underline-offset-4 hover:text-text ${focus}`}
				href={primaryPin.directionsUrl}
				target="_blank"
				rel="noopener noreferrer"
			>
				{copy.directions}
				<span aria-hidden="true">↗</span>
				<span className="sr-only">{copy.newTab}</span>
			</a>
		</>
	);
}
