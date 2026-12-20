// Run against the built app with Playwright on NODE_PATH, as in legal.browser.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3000";

function near(actual, expected) {
	assert.ok(Math.abs(actual - expected) < 1, `${actual} ≈ ${expected}`);
}

async function checkLayout(page, width, slug) {
	await page.setViewportSize({ width, height: width < 640 ? 1140 : 900 });
	const {
		photo,
		facts,
		map,
		columns,
		gap,
		overflow,
		badge,
		ink,
		before,
		after,
	} = await page.locator("main .bg-campus-photo").evaluate((frame) => {
		const grid = frame.parentElement;
		const [photo, facts, map] = Array.from(grid.children, (item) =>
			item.getBoundingClientRect().toJSON(),
		);
		const style = getComputedStyle(grid);
		const label = getComputedStyle(grid.querySelector("[data-type]"));
		return {
			photo,
			facts,
			map,
			columns: style.gridTemplateColumns.split(" ").length,
			gap: parseFloat(style.gap),
			overflow: document.documentElement.scrollWidth > innerWidth,
			badge: label.backgroundColor,
			ink: label.color,
			before:
				photo.top - grid.previousElementSibling.getBoundingClientRect().bottom,
			after:
				grid.nextElementSibling.getBoundingClientRect().top -
				grid.getBoundingClientRect().bottom,
		};
	});
	const desktop = width >= 1024;
	const phone = width < 640;
	const inner = Math.min(width, 1200) - 40;
	const size = desktop
		? Math.min(312, Math.max(280, width / 4))
		: phone
			? inner
			: Math.min(320, inner * 0.4);
	assert.equal(overflow, false);
	assert.equal(columns, desktop ? 3 : phone ? 1 : 2);
	assert.equal(gap, desktop ? 24 : phone ? 16 : 20);
	near(before, desktop ? 32 : 24);
	near(after, desktop ? 64 : 48);
	near(photo.width, size);
	near(photo.height, phone ? size * 0.75 : size);
	near(
		facts.width,
		desktop ? (inner - size - 48) / 2 : phone ? inner : inner - size - gap,
	);
	near(facts.left, phone ? photo.left : photo.right + gap);
	near(facts.top, phone ? photo.bottom + gap : photo.top);
	near(map.left, desktop ? facts.right + gap : photo.left);
	near(map.width, desktop ? facts.width : inner);
	near(
		map.top,
		desktop ? photo.top : Math.max(photo.bottom, facts.bottom) + gap,
	);
	if (desktop) near(map.height, facts.height);
	else assert.ok(map.height >= (phone ? 128 : 160));
	assert.equal(
		badge,
		slug === "unsa" ? "rgb(255, 225, 168)" : "rgb(201, 203, 163)",
	);
	assert.equal(ink, "rgb(71, 45, 48)");
	assert.equal(
		await page.locator("main select[aria-label]").isVisible(),
		!desktop,
	);
}

test("campus panels reflow across breakpoints for all universities and themes", async (t) => {
	const browser = await chromium.launch({
		channel: "chrome",
		args: ["--window-size=1600,1280"],
	});
	t.after(() => browser.close());
	const errors = [];
	for (const colorScheme of ["light", "dark"]) {
		const page = await browser.newPage({
			baseURL,
			colorScheme,
			reducedMotion: "reduce",
		});
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (msg) => {
			if (
				msg.type() === "error" &&
				!msg.text().includes("Failed to load resource")
			)
				errors.push(msg.text());
		});
		await page.route("**/*", (route) => {
			const url = new URL(route.request().url());
			if (url.origin === baseURL) return route.continue();
			if (!["fonts.gstatic.com", "fonts.googleapis.com"].includes(url.hostname))
				errors.push(url.href);
			return route.abort();
		});
		await page.addInitScript(() => {
			localStorage.setItem(
				"kudadalje-cookie-preferences-v1",
				JSON.stringify({ analytics: false, marketing: false }),
			);
		});
		for (const prefix of ["", "/en"]) {
			for (const slug of ["unsa", "ius", "ssst", "ibu"]) {
				await page.goto(`${prefix}/universities/${slug}`);
				await page.waitForSelector("main h1 + a");
				assert.equal(
					await page.locator("html.dark").count(),
					Number(colorScheme === "dark"),
				);
				for (const width of [360, 390, 639, 640, 768, 1023, 1024, 1440]) {
					await checkLayout(page, width, slug);
					if (
						process.env.SCREENSHOTS &&
						slug === "ius" &&
						[390, 768, 1440].includes(width)
					) {
						// Capture a direct visit at the new size, after testing live reflow.
						await page.reload();
						await page.waitForSelector("main h1 + a");
						await checkLayout(page, width, slug);
						await page.screenshot({
							path: `${process.env.SCREENSHOTS}/${prefix ? "en" : "bs"}-${colorScheme}-${width}.png`,
						});
					}
				}
			}
		}
		await page.close();
	}
	assert.deepEqual(errors, []);
});
