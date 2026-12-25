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
		shapes: [],
		destroyed: 0,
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
					container.dataset.canvas = "true";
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
			AdvancedMarkerElement: class {
				constructor(options) {
					Object.assign(this, options);
					state.markers.push(this);
				}
			},
		};
	};
	sdk.__ib__();
}

test("campus maps require activation, reuse one viewer, and recover without live requests", async (t) => {
	const { output } = await build({
		configFile: false,
		envDir: false,
		logLevel: "error",
		plugins: [tailwindcss()],
		define: {
			"import.meta.env.VITE_CAMPUS_MAPS_ENABLED": JSON.stringify("true"),
			"import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY": JSON.stringify("fixture"),
			"import.meta.env.VITE_GOOGLE_MAPS_MAP_ID": JSON.stringify("test"),
		},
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
		const picker = page.getByRole("combobox");
		const button = page.getByRole("button");
		const link = page.getByRole("link");
		const status = page.getByRole("status");
		const waitReady = () =>
			page
				.getByText(copy.ready, { exact: true })
				.waitFor({ state: "attached" });
		assert.equal(await picker.inputValue(), "");
		assert.equal(await page.locator("a,button").count(), 0);
		await picker.selectOption("long");
		await button.hover();
		for (const control of [picker, button, link]) {
			const { width, height } = await control.boundingBox();
			assert.ok(height >= 44 && width >= 44);
		}
		if (process.env.SCREENSHOTS)
			await page.screenshot({
				path: `${process.env.SCREENSHOTS}/${locale}-map.png`,
			});
		await page.evaluate(() => document.documentElement.classList.add("dark"));
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		await picker.selectOption("east");
		assert.equal(loads.length, 0);
		assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
		assert.match(await link.getAttribute("href"), /destination=12.5%2C-30.25$/);
		mode = "delay";
		await button.evaluate((el) => {
			el.focus();
			el.click();
			el.click();
		});
		await picker.selectOption("west");
		await waitReady();
		assert.equal(loads.length, 1);
		assert.equal(loads[0].get("language"), locale);
		assert.equal(loads[0].get("region"), "BA");
		assert.equal(await link.getAttribute("target"), "_blank");
		assert.match(await link.getAttribute("href"), /destination=11%2C-36$/);
		const stats = await page.evaluate(() => window.stats);
		assert.equal(stats.maps, 1);
		assert.equal(stats.options.gestureHandling, "cooperative");
		assert.equal(stats.options.streetViewControl, false);
		assert.equal(stats.shapes.length, 2);
		assert.equal(stats.shapes[0].paths.length, 2);
		assert.deepEqual(stats.points[0], stats.markers.at(-1).position);
		for (const width of [360, 768, 1024]) {
			await page.setViewportSize({ width, height: 850 });
			const box = await page.locator("[data-canvas]").boundingBox();
			assert.ok(box.height >= (width === 768 ? 280 : 240));
		}
		await page.evaluate(() => {
			document.documentElement.classList.remove("dark");
			window.renderCampus();
		});
		assert.equal(await picker.inputValue(), "west");
		await picker.selectOption("east");
		await waitReady();
		assert.ok(
			await page.evaluate(
				() =>
					window.stats.maps === 1 &&
					window.stats.shapes.every((p) => !p.map) &&
					window.stats.markers.filter((m) => m.map).length === 1 &&
					window.stats.center.lng === -30.25,
			),
		);
		await page.evaluate(() => window.gm_authFailure());
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);
		assert.ok(await link.isVisible());
		await page.waitForFunction(() => window.stats.destroyed === 1);

		await page.reload();
		await picker.selectOption("east");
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
		assert.equal(loads.length, 3);

		mode = "delay";
		await page.reload();
		await picker.selectOption("east");
		await Promise.all([
			page.waitForRequest("https://maps.googleapis.com/**"),
			button.click(),
		]);
		await page.evaluate(() => window.renderCampus("other"));
		await page.waitForFunction(() => window.stats);
		assert.equal(await page.evaluate(() => window.stats.maps), 0);
		assert.equal(await page.locator("a,select,button").count(), 0);

		mode = "success";
		await page.reload();
		await picker.selectOption("east");
		await page.evaluate(() => {
			window.overLimit = true;
		});
		await button.click();
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);
		mode = "auth";
		await page.reload();
		await picker.selectOption("east");
		await button.click();
		await page.getByText(copy.error).waitFor();
		assert.equal(await button.count(), 0);
		assert.ok(await link.isVisible());

		mode = "success";
		await page.reload();
		await picker.selectOption("east");
		await page.evaluate(() => {
			window.delayOutline = true;
		});
		await picker.selectOption("west");
		await button.click();
		await page.waitForFunction(() => window.releaseOutline);
		assert.equal(await page.evaluate(() => window.stats?.maps ?? 0), 0);
		await page.evaluate(() => window.releaseOutline());
		await waitReady();
		assert.equal(await page.evaluate(() => window.stats.shapes.length), 2);
		await page.reload();
		await picker.selectOption("east");
		await page.clock.install();
		await page.evaluate(() => {
			window.stall = true;
		});
		await button.click();
		await page.waitForFunction(() => window.stats?.markers.length);
		await page.clock.fastForward(10100);
		await page.getByText(copy.retry).waitFor();
		assert.equal(await status.textContent(), copy.error);
		assert.ok(await link.isVisible());
		await page.close();
	}
	assert.deepEqual(errors, []);
});
