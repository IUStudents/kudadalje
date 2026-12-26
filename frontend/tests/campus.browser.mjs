// Bundle only the fixture and real panel. All requests, including the SDK, are served in memory.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};

const { chromium } = createRequire(import.meta.url)("playwright");

function fakeSDK() {
	const state = {
		maps: 0,
		markers: [],
		pins: [],
		shapes: [],
		destroyed: 0,
		mapClicks: [],
		markerClicks: [],
		clickMap() {
			for (const fn of [...this.mapClicks]) fn();
		},
		clickMarker() {
			for (const fn of [...this.markerClicks]) fn();
		},
	};
	window.stats = state;
	const sdk = window.google.maps;
	sdk.LatLngBounds = class {
		points = [];
		extend(point) {
			this.points.push(point);
		}
	};
	sdk.event = {
		addListenerOnce(_map, event, ready) {
			if (event !== "tilesloaded") throw Error(event);
			const timer = setTimeout(ready, window.stall ? 60000 : 5);
			return { remove: () => clearTimeout(timer) };
		},
		clearInstanceListeners() {
			state.destroyed++;
		},
	};
	sdk.importLibrary = async () => {
		if (window.overLimit)
			throw Object.assign(new Error("quota"), { code: "OVER_QUERY_LIMIT" });
		return {
			Map: class {
				constructor(container, options) {
					state.maps++;
					state.options = options;
					this.container = container;
					container.dataset.canvas = "true";
				}
				addListener(event, fn) {
					if (event === "click") state.mapClicks.push(fn);
					return {
						remove: () => {
							state.mapClicks = state.mapClicks.filter((item) => item !== fn);
						},
					};
				}
				setCenter(point) {
					state.center = point;
				}
				getCenter() {
					const point = state.center ?? state.options?.center;
					return point ? { lat: () => point.lat, lng: () => point.lng } : null;
				}
				setZoom(zoom) {
					state.zoom = zoom;
				}
				getZoom() {
					return state.zoom ?? state.options?.zoom ?? 17;
				}
				fitBounds(bounds) {
					state.points = bounds.points;
				}
			},
			Polygon: class {
				constructor({ paths, map }) {
					this.map = map;
					this.paths = paths;
					state.shapes.push(this);
				}
				setMap(map) {
					this.map = map;
				}
			},
			PinElement: function PinElement(options) {
				const el = document.createElement("div");
				el.dataset.coralPin = options?.background ?? "";
				Object.assign(el, options);
				state.pins.push(options);
				return el;
			},
			AdvancedMarkerElement: class {
				constructor(options) {
					Object.assign(this, options);
					state.markers.push(this);
				}
				addListener(event, fn) {
					if (event === "gmp-click") state.markerClicks.push(fn);
					return {
						remove: () => {
							state.markerClicks = state.markerClicks.filter(
								(item) => item !== fn,
							);
						},
					};
				}
			},
		};
	};
	sdk.__ib__();
}

test("campus map auto-loads with coral pin, theme sync, click-to-directions, and recovery", async (t) => {
	const { output } = await build({
		configFile: false,
		envDir: false,
		logLevel: "error",
		plugins: [tailwindcss()],
		build: {
			write: false,
			rolldownOptions: { input: "tests/campusHarness.jsx" },
		},
	});
	const js = output.find((asset) => asset.isEntry).fileName;
	const css = output.find((asset) => asset.fileName.endsWith(".css")).fileName;
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const errors = [];
	for (const [locale, { campusMap: copy }] of Object.entries({ bs, en })) {
		const page = await browser.newPage({
			viewport: { width: 360, height: 900 },
			hasTouch: true,
		});
		page.setDefaultTimeout(4000);
		const loads = [];
		let mode = "success";
		page.on("pageerror", (error) => errors.push(error.message));
		await page.addInitScript(() => {
			window.opened = [];
			window.open = (url, target, features) => {
				window.opened.push({ url, target, features });
				return null;
			};
		});
		await page.route("**/*", async (route) => {
			const url = new URL(route.request().url());
			if (
				url.hostname === "maps.googleapis.com" &&
				url.pathname === "/maps/api/js"
			) {
				loads.push(url.searchParams);
				if (mode === "blocked") return route.abort();
				if (mode === "auth")
					return route.fulfill({
						contentType: "text/javascript",
						body: "window.gm_authFailure()",
					});
				if (mode === "delay")
					await new Promise((resolve) => setTimeout(resolve, 250));
				return route.fulfill({
					contentType: "text/javascript",
					body: `(${fakeSDK.toString()})()`,
				});
			}
			if (url.origin === "http://localhost") {
				if (url.pathname.startsWith("/assets/patterns/"))
					return route.fulfill({ status: 204 });
				if (url.pathname === "/")
					return route.fulfill({
						contentType: "text/html",
						body: `<!doctype html><html lang="${locale}"><link rel="stylesheet" href="/${css}"><div id="root"></div><script type="module" src="/${js}"></script></html>`,
					});
				const asset = output.find(
					(item) => item.fileName === url.pathname.slice(1),
				);
				if (asset)
					return route.fulfill({
						contentType:
							asset.type === "chunk" ? "text/javascript" : "text/css",
						body: asset.code ?? asset.source,
					});
			}
			errors.push(url.origin + url.pathname);
			return route.abort();
		});
		await page.goto("http://localhost/");
		const button = page.getByRole("button");
		const status = page.getByRole("status");
		const waitReady = () =>
			page
				.getByText(copy.ready, { exact: true })
				.waitFor({ state: "attached" });

		await waitReady();
		assert.equal(loads.length, 1);
		assert.equal(loads[0].get("language"), locale);
		assert.equal(loads[0].get("region"), "BA");
		assert.equal(await page.locator("select,a").count(), 0);

		const stats = await page.evaluate(() => ({
			maps: window.stats.maps,
			options: window.stats.options,
			pinColor: window.stats.pins.at(-1)?.background,
			markerCount: window.stats.markers.filter((m) => m.map).length,
		}));
		assert.equal(stats.maps, 1);
		assert.equal(stats.markerCount, 1);
		assert.equal(stats.pinColor, "#e26d5c");
		assert.equal(stats.options.colorScheme, "LIGHT");
		assert.equal(stats.options.gestureHandling, "cooperative");
		assert.equal(stats.options.streetViewControl, false);

		// Clicking map or marker opens Google Maps directions.
		await page.evaluate(() => {
			window.stats.clickMap();
			window.stats.clickMarker();
		});
		const openedEast = await page.evaluate(() => window.opened);
		assert.equal(openedEast.length, 2);
		for (const call of openedEast) {
			assert.match(
				call.url,
				/destination=12.5%2C-30.25&destination_place_id=ChIJ_EAST_OFFICIAL$/,
			);
			assert.equal(call.target, "_blank");
			assert.equal(call.features, "noopener,noreferrer");
		}

		// Switching site under the same theme reuses the single viewer.
		await page.evaluate(() => window.renderCampus("west"));
		await waitReady();
		assert.equal(await page.evaluate(() => window.stats.maps), 1);
		await page.evaluate(() => {
			window.opened = [];
			window.stats.clickMarker();
		});
		const openedWest = await page.evaluate(() => window.opened);
		assert.equal(openedWest.length, 1);
		assert.match(
			openedWest[0].url,
			/destination=11%2C-36&destination_place_id=ChIJ_WEST_OFFICIAL$/,
		);

		// Toggling dark mode switches colorScheme to DARK.
		await page.evaluate(() => document.documentElement.classList.add("dark"));
		await waitReady();
		assert.equal(
			await page.evaluate(() => window.stats.options.colorScheme),
			"DARK",
		);
		assert.equal(await page.evaluate(() => window.stats.maps), 2);

		await page.evaluate(() => window.gm_authFailure());
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);

		// Offline + blocked + retry recovery
		await page.context().setOffline(true);
		await page.reload();
		await page.getByText(copy.retry).waitFor();
		await page.context().setOffline(false);
		mode = "blocked";
		await button.click();
		await page.getByText(copy.retry).waitFor();
		mode = "success";
		await button.press("Enter");
		await waitReady();

		// Empty sites navigation cleans up cleanly
		await page.evaluate(() => window.renderCampus("empty", "other"));
		assert.equal(await page.locator("a,select,button").count(), 0);

		// Quota and auth failures suppress retry loops
		mode = "success";
		await page.reload();
		await page.addInitScript(() => {
			window.overLimit = true;
		});
		await page.reload();
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);
		assert.equal(await status.innerText(), copy.error);
		await page.close();
	}
	assert.deepEqual(errors, []);
});
