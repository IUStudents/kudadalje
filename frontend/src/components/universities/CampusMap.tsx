import { useEffect, useRef, useState } from "react";
import { type Campus, directions, initialCampus } from "../../data/campuses";
import type { createViewer } from "../../lib/campusMaps";
import type { Locale, Translations } from "../../lib/locale";

type Copy = Translations<"universityDetail">["universityDetail"]["campusMap"];
type Props = { sites: Campus[]; locale: Locale; copy: Copy; location: string };
type Viewer = Awaited<ReturnType<typeof createViewer>>;
type State = "idle" | "loading" | "ready" | "error" | "blocked";
const enabled =
	import.meta.env.VITE_CAMPUS_MAPS_ENABLED === "true" &&
	!!import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY?.trim() &&
	!!import.meta.env.VITE_GOOGLE_MAPS_MAP_ID?.trim();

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

function messageFor(state: State, copy: Copy) {
	if (!enabled) return copy.unavailable;
	if (state === "blocked" || state === "error") return copy.error;
	return state === "idle" ? copy.notice : copy[state];
}

export default function CampusMap({ sites, locale, copy, location }: Props) {
	const [selected, setSelected] = useState(() => initialCampus(sites)?.id);
	const site = sites.find((item) => item.id === selected);
	const [state, setState] = useState<State>("idle");
	const [outlined, setOutlined] = useState(false);
	const active = state === "loading" || state === "ready";
	const canvas = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const link = useRef<HTMLAnchorElement>(null);
	const viewer = useRef<Viewer | undefined>(undefined);
	const entrance = site
		? copy.entrance.replace("{campus}", site.name[locale])
		: "";

	useEffect(() => {
		if (!active) return;
		return () => {
			viewer.current?.destroy();
			viewer.current = undefined;
		};
	}, [active]);

	useEffect(() => {
		const element = canvas.current;
		if (!element || !site || !active) return;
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
		async function display(destination: Campus, container: HTMLDivElement) {
			if (!navigator.onLine) return fail(false);
			const maps = await import("../../lib/campusMaps");
			signal.throwIfAborted();
			unsubscribe = maps.watchFailures(locale, () => fail(true));
			if (!unsubscribe) return;
			// Resolve the optional shape before constructing the map so we never miss its first tilesloaded event.
			const outlines = destination.boundary
				? await import("../../lib/campusBoundary")
						.then((module) => module.loadBoundary(destination))
						.catch(() => [])
				: [];
			signal.throwIfAborted();
			const instance =
				viewer.current ??
				(await maps.createViewer(
					container,
					locale,
					signal,
					destination.entrance,
				));
			if (signal.aborted) {
				instance.destroy();
				return;
			}
			viewer.current = instance;
			instance.show(destination, entrance, outlines, () => {
				if (signal.aborted) return;
				setOutlined(outlines.length > 0);
				finish("ready");
			});
		}
		display(site, element).catch((error: unknown) => {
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
	}, [site, locale, active, entrance]);

	if (!sites.length)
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
	return (
		<>
			<p className="font-bold text-text">{copy.title}</p>
			{sites.length > 1 && (
				<label className="w-full text-left text-sm font-medium">
					{copy.site}
					<select
						className={`mt-1 min-h-11 w-full rounded-leaf border-2 border-sage bg-surface px-2 text-base text-text ${focus}`}
						value={selected ?? ""}
						onChange={(event) => {
							setSelected(event.target.value);
							if (active) setState("loading");
						}}
					>
						<option value="" disabled>
							{copy.choose}
						</option>
						{sites.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name[locale]}
							</option>
						))}
					</select>
				</label>
			)}
			{site && (
				<>
					<p className="text-sm text-muted">{entrance}</p>
					{(sites.length > 1 || site.address[locale] !== location) && (
						<p>{site.address[locale]}</p>
					)}
					{site.evidence.credit && <small>{site.evidence.credit}</small>}
				</>
			)}
			<div
				className={`relative flex w-full flex-col items-center justify-center gap-3 ${site && enabled ? "min-h-60 rounded-leaf bg-bg p-3 sm:min-h-70 lg:min-h-60" : ""}`}
			>
				<div className={`absolute inset-0 ${ready ? "" : "invisible"}`}>
					<div className="size-full" ref={canvas} />
				</div>
				{site && enabled && !ready && <LocationPin />}
				<p role="status" className={ready ? "sr-only" : "text-sm text-muted"}>
					{site ? messageFor(state, copy) : ""}
				</p>
				{site && enabled && !ready && state !== "blocked" && (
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
			{site && (
				<>
					{ready && outlined && site.boundary?.evidence.credit && (
						<small>{site.boundary.evidence.credit}</small>
					)}
					<a
						ref={link}
						className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted underline underline-offset-4 hover:text-text ${focus}`}
						href={directions(site.entrance)}
						target="_blank"
						rel="noopener noreferrer"
					>
						{copy.directions}
						<span aria-hidden="true">↗</span>
						<span className="sr-only">{copy.newTab}</span>
					</a>
				</>
			)}
		</>
	);
}
