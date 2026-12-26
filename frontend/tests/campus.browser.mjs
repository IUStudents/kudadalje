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
		infoOpen: false,
		infoAnchor: null,
		infoContent: null,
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
				addListener() {
					return { remove() {} };
				}
				setCenter(point) {
					state.center = point;
				}
				setZoom(zoom) {
					state.zoom = zoom;
				}
				fitBounds(bounds) {
					state.points = bounds.points;
				}
			},
			InfoWindow: class {
				constructor() {
					this.host = document.createElement("div");
					this.host.dataset.fakeInfoWindow = "true";
				}
				addListener() {
					return { remove() {} };
				}
				setContent(content) {
					state.infoContent = content;
					this.host.replaceChildren();
					if (content instanceof Node) this.host.append(content);
				}
				open({ map, anchor }) {
					state.infoOpen = true;
					state.infoAnchor = anchor;
					if (map?.container && !this.host.isConnected) {
						map.container.append(this.host);
					}
				}
				close() {
					state.infoOpen = false;
					state.infoAnchor = null;
					this.host.remove();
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
				el.dataset.redPin = options?.background ?? "";
				Object.assign(el, options);
				state.pins.push(options);
				return el;
			},
			AdvancedMarkerElement: class {
				constructor(options) {
					this.listeners = new Map();
					Object.assign(this, options);
					state.markers.push(this);
					if (options.content instanceof Node && options.map?.container) {
						options.map.container.append(options.content);
					}
				}
				addEventListener(type, fn) {
					if (!this.listeners.has(type)) this.listeners.set(type, new Set());
					this.listeners.get(type).add(fn);
				}
				removeEventListener(type, fn) {
					this.listeners.get(type)?.delete(fn);
				}
			},
		};
	};
	sdk.__ib__();
}

test("singular campus map deduplicates red pins, shows hover address + placeId link, and recovers", async (t) => {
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
		const link = page.getByRole("link", { name: copy.directions });
		const status = page.getByRole("status");
		const waitReady = () =>
			page
				.getByText(copy.ready, { exact: true })
				.waitFor({ state: "attached" });

		// Singular map: no dropdown selector is rendered
		assert.equal(await page.locator("select").count(), 0);
		assert.equal(loads.length, 0);
		await button.hover();
		for (const control of [button, link]) {
			const { width, height } = await control.boundingBox();
			assert.ok(height >= 44 && width >= 44);
		}
		assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
		assert.match(
			await link.getAttribute("href"),
			/destination=12.5%2C-30.25&destination_place_id=ChIJ_EAST_OFFICIAL$/,
		);

		mode = "delay";
		await button.evaluate((el) => {
			el.focus();
			el.click();
			el.click();
		});
		await waitReady();
		assert.equal(loads.length, 1);
		assert.equal(loads[0].get("language"), locale);
		assert.equal(loads[0].get("region"), "BA");

		const stats = await page.evaluate(() => ({
			maps: window.stats.maps,
			markerCount: window.stats.markers.filter((m) => m.map).length,
			pinColors: window.stats.pins.map((p) => p.background),
			options: window.stats.options,
			shapes: window.stats.shapes.length,
			pointsCount: window.stats.points?.length ?? 0,
		}));
		// 3 input sites (2 identical + 1 distinct) -> 2 red pins on 1 singular map
		assert.equal(stats.maps, 1);
		assert.equal(stats.markerCount, 2);
		assert.deepEqual(stats.pinColors, ["#EA4335", "#EA4335"]);
		assert.equal(stats.options.gestureHandling, "cooperative");
		assert.equal(stats.options.streetViewControl, false);
		assert.equal(stats.shapes, 2);
		assert.ok(stats.pointsCount >= 2);

		// Hovering first red pin displays address and links to Google Maps with placeId
		const redPins = page.locator("[data-red-pin]");
		assert.equal(await redPins.count(), 2);
		await redPins.nth(0).dispatchEvent("mouseenter");
		const info = page.locator("[data-fake-info-window]");
		await info.waitFor();
		assert.ok(
			(await info.locator("[data-pin-address]").innerText()).includes(
				locale === "bs" ? "Testna ulica 1" : "Test Street 1",
			),
		);
		const placeAnchor = info.locator("a");
		assert.equal(await placeAnchor.getAttribute("target"), "_blank");
		assert.equal(await placeAnchor.getAttribute("rel"), "noopener noreferrer");
		assert.match(
			await placeAnchor.getAttribute("href"),
			/query_place_id=ChIJ_EAST_OFFICIAL/,
		);

		// Hovering second red pin switches popup to West's address + placeId
		await redPins.nth(1).dispatchEvent("mouseenter");
		assert.ok(
			(await info.locator("[data-pin-address]").innerText()).includes(
				locale === "bs" ? "Testna ulica 2" : "Test Street 2",
			),
		);
		assert.match(
			await placeAnchor.getAttribute("href"),
			/query_place_id=ChIJ_WEST_OFFICIAL/,
		);

		// Switching to university where all faculties share same coordinates renders 1 red pin
		await page.evaluate(() => window.renderCampus("single"));
		await button.click();
		await waitReady();
		assert.equal(
			await page.evaluate(
				() => window.stats.markers.filter((m) => m.map).length,
			),
			1,
		);

		await page.evaluate(() => window.gm_authFailure());
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);
		assert.ok(await link.isVisible());

		// Offline + blocked + retry recovery
		await page.reload();
		await page.context().setOffline(true);
		await button.click();
		await page.getByText(copy.retry).waitFor();
		await page.context().setOffline(false);
		mode = "blocked";
		await button.click();
		await page.getByText(copy.retry).waitFor();
		assert.equal(loads.length, 2);
		mode = "success";
		await button.press("Enter");
		await waitReady();
		assert.equal(
			await link.evaluate((el) => document.activeElement === el),
			true,
		);

		// Empty sites navigation during loading cleans up cleanly
		mode = "delay";
		await page.reload();
		await Promise.all([
			page.waitForRequest("https://maps.googleapis.com/**"),
			button.click(),
		]);
		await page.evaluate(() => window.renderCampus("other"));
		await page.waitForFunction(() => window.stats);
		assert.equal(await page.evaluate(() => window.stats.maps), 0);
		assert.equal(await page.locator("a,select,button").count(), 0);

		// Quota and auth failures suppress retry loops
		mode = "success";
		await page.reload();
		await page.evaluate(() => {
			window.overLimit = true;
		});
		await button.click();
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);

		mode = "auth";
		await page.reload();
		await button.click();
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);
		assert.ok(await link.isVisible());

		// Delayed outline waits before constructing map, stall times out cleanly
		mode = "success";
		await page.reload();
		await page.evaluate(() => {
			window.delayOutline = true;
		});
		await button.click();
		await page.waitForFunction(() => window.releaseOutline);
		assert.equal(await page.evaluate(() => window.stats?.maps ?? 0), 0);
		await page.evaluate(() => window.releaseOutline());
		await waitReady();
		assert.equal(await page.evaluate(() => window.stats.shapes.length), 2);

		await page.reload();
		await page.clock.install();
		await page.evaluate(() => {
			window.stall = true;
		});
		await button.click();
		await page.waitForFunction(() => window.stats?.markers.length);
		await page.clock.fastForward(10100);
		await page.getByText(copy.retry).waitFor();
		assert.equal(await status.innerText(), copy.error);
		assert.ok(await link.isVisible());
		await page.close();
	}
	assert.deepEqual(errors, []);
});
