// Optional production browser checks. Start the built app and supply Playwright
// from the developer's test environment (NODE_PATH) without adding app dependencies.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const key = "kudadalje-cookie-preferences-v1";
const documents = ["privacy", "terms"];

async function open(browser, path, width, theme, storage = "empty") {
	const page = await browser.newPage({
		baseURL,
		viewport: { width, height: width === 1024 ? 540 : 800 },
		hasTouch: width < 1024,
		reducedMotion: "reduce",
		colorScheme: theme,
	});
	page.setDefaultTimeout(4500);
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (msg) => {
		if (
			msg.type() === "error" &&
			!msg.text().includes("Failed to load resource")
		)
			errors.push(msg.text());
	});
	await page.route("https://fonts.**/*", (route) => route.abort());
	if (storage === "saved") {
		await page.route("**/api/auth/me", (route) =>
			route.fulfill({
				json: {
					user: {
						id: "legal-reader",
						firstName: "Lejla",
						lastName: "B",
						username: "reader",
						email: "reader@example.com",
						locale: "en",
						role: "eif",
						avatarUrl: null,
					},
				},
			}),
		);
	}
	await page.addInitScript(
		({ key, storage }) => {
			if (storage === "blocked") {
				Object.defineProperty(window, "localStorage", {
					get() {
						throw new DOMException("blocked", "SecurityError");
					},
				});
			}
			if (storage === "saved") {
				localStorage.setItem(
					key,
					JSON.stringify({ analytics: true, marketing: false }),
				);
			}
		},
		{ key, storage },
	);
	await page.goto(path);
	await ready(page);
	assert.equal(await page.locator("dialog[open]").count(), 0);
	return { page, errors };
}
async function ready(page) {
	await page.waitForFunction(() =>
		sessionStorage.getItem("kudadalje.accounts.v2"),
	);
}
async function atHeading(page, id) {
	await page.waitForFunction((id) => document.activeElement?.id === id, id);
	await page.waitForFunction((id) => {
		const top = document.getElementById(id).getBoundingClientRect().top;
		return (
			top >= document.querySelector("header").getBoundingClientRect().bottom &&
			top < innerHeight
		);
	}, id);
	if (id !== "top")
		await page.waitForFunction(
			(id) =>
				document.querySelector("main nav a[aria-current=location]")?.hash ===
				`#${id}`,
			id,
		);
}
async function select(page, id, mobile) {
	if (mobile) await page.locator("main summary").tap();
	const link = page.locator(`main nav a[href="#${id}"]:visible`);
	if (mobile) await link.tap();
	else await link.press("Enter");
	await atHeading(page, id);
	assert.equal(await page.locator("main details[open]").count(), 0);
}

async function layout(browser, name, prefix, theme, width) {
	const mobile = width < 1024;
	const { page, errors } = await open(
		browser,
		`${prefix}/${name}#quiz`,
		width,
		theme,
	);
	try {
		await atHeading(page, "quiz");
		assert.equal(
			await page.locator("html.dark").count(),
			Number(theme === "dark"),
		);
		assert.equal(await page.locator("main summary").isVisible(), mobile);
		assert.equal(
			await page.locator("main nav a:visible").count(),
			mobile ? 0 : name === "privacy" ? 13 : 15,
		);
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		const y = await page.evaluate(() => scrollY);
		await page.locator("header button[aria-pressed]:visible").click();
		await page.waitForFunction(
			(theme) =>
				document.documentElement.classList.contains("dark") !==
				(theme === "dark"),
			theme,
		);
		assert.equal(await page.evaluate(() => scrollY), y);
		await select(page, "content", mobile);
		await page.goBack();
		await atHeading(page, "quiz");
		await page.goForward();
		await atHeading(page, "content");
		await page.reload();
		await atHeading(page, "content");
		await page.locator('main a[href="#top"]').click();
		await atHeading(page, "top");
		if (!mobile)
			await page.waitForFunction(
				() => document.querySelector("main nav > div").scrollTop === 0,
			);
		assert.equal(await page.getByRole("main").count(), 1);
		assert.equal(await page.getByRole("article").count(), 1);
		assert.equal(await page.locator("main").getByRole("navigation").count(), 1);
		if (mobile) await page.locator("main summary").press("Enter");
		assert.ok(
			await page
				.locator("main :is(a, button, summary):visible")
				.evaluateAll((links) =>
					links.every((link) => {
						const rect = link.getBoundingClientRect();
						return rect.height >= 44 && rect.width >= 44;
					}),
				),
		);
		if (mobile) await page.locator("main summary").press("Enter");
		if (
			process.env.LEGAL_SCREENSHOTS &&
			!prefix &&
			((width === 360 && theme === "light") ||
				(width === 1440 && theme === "dark"))
		) {
			await page.screenshot({
				path: `${process.env.LEGAL_SCREENSHOTS}/${name}-${width}.png`,
			});
		}
		if (width === 390 || width === 1024 || width === 1440) {
			const ids = await page
				.locator("article h2")
				.evaluateAll((els) => els.map((el) => el.id));
			for (const id of ids) await select(page, id, mobile);
			await select(page, "quiz", mobile);
			await page.setViewportSize({ width: mobile ? 1280 : 390, height: 540 });
			if (mobile)
				await page.waitForFunction(() => {
					const panel = document.querySelector("main nav > div");
					const current = panel.querySelector('[aria-current="location"]');
					return (
						current.getBoundingClientRect().bottom <=
						panel.getBoundingClientRect().bottom
					);
				});
			await atHeading(page, "quiz");
		}
		assert.equal(
			await page.evaluate((key) => localStorage.getItem(key), key),
			null,
		);
		const destination = name === "privacy" ? "terms" : "privacy";
		await page.locator(`footer a[href="${prefix}/${destination}"]`).click();
		await page
			.locator(destination === "terms" ? "#purpose" : "#storage")
			.waitFor();
		await page.waitForFunction(() => document.activeElement?.tagName === "H1");
		assert.equal(await page.locator("dialog[open]").count(), 0);
		assert.equal(
			await page.evaluate((key) => localStorage.getItem(key), key),
			null,
		);
		assert.deepEqual(errors, []);
	} catch (error) {
		console.error(
			{ name, prefix, theme, width, url: page.url(), errors },
			await page.evaluate(() => [
				document.activeElement?.id,
				document.querySelector("main nav a[aria-current]")?.hash,
				document.activeElement?.getBoundingClientRect().top,
				scrollY,
			]),
		);
		throw error;
	} finally {
		await page.close();
	}
}

test("legal pages support fragment navigation, reading and cookie choices", async (t) => {
	const browser = await chromium.launch({ channel: "chrome" });
	try {
		for (const name of documents) {
			for (const width of [360, 390, 768, 1024, 1440]) {
				await Promise.all(
					["", "/en"].flatMap((prefix) =>
						["light", "dark"].map((theme) =>
							layout(browser, name, prefix, theme, width),
						),
					),
				);
				t.diagnostic(
					`${name} at ${width}px passed in both languages and themes`,
				);
			}
		}
		// Equivalent CSS viewport and pixel density to a 1440 x 900 display at 200%.
		for (const name of documents) {
			const zoom = await browser.newPage({
				baseURL,
				viewport: { width: 720, height: 450 },
				deviceScaleFactor: 2,
			});
			await zoom.route("https://fonts.**/*", (route) => route.abort());
			await zoom.goto(`/${name}`);
			await ready(zoom);
			const tree = await zoom.locator("main").ariaSnapshot();
			assert.match(tree, /navigation "Na ovoj stranici"/);
			assert.match(tree, /article/);
			assert.equal(
				(tree.match(/\[level=2\]/g) ?? []).length,
				name === "privacy" ? 13 : 15,
			);
			assert.ok(
				await zoom.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			);
			await zoom.locator("main summary").press("Enter");
			await zoom.locator('details a[href="#contact"]').press("Enter");
			await atHeading(zoom, "contact");
			await zoom.close();
		}
		for (const storage of ["empty", "saved", "blocked"]) {
			const { page, errors } = await open(
				browser,
				"/en/privacy#unknown",
				390,
				"light",
				storage,
			);
			await page.locator("main h1").waitFor();
			if (storage === "saved")
				await page.locator('header button[aria-label*="Lejla"]').waitFor();
			await page.locator('footer a[href="/en/terms"]').click();
			await page.locator("#purpose").waitFor();
			assert.equal(await page.locator("dialog[open]").count(), 0);
			if (storage === "saved") {
				assert.deepEqual(
					await page.evaluate(
						(key) => JSON.parse(localStorage.getItem(key)),
						key,
					),
					{ analytics: true, marketing: false },
				);
				await page.locator('header button[aria-label*="Lejla"]').waitFor();
			}
			await page.locator('footer a[href="/en/privacy"]').click();
			await page.locator("#storage").waitFor();
			assert.equal(await page.locator("dialog[open]").count(), 0);
			if (storage === "empty") {
				await page.locator('article a[href="/en/contact"]').click();
				await page.locator("dialog[open] #cookie-heading").waitFor();
				await page.goBack();
				await page.locator("article").waitFor();
				await page.locator("dialog[open]").waitFor({ state: "hidden" });
			}
			await page.locator("footer button[aria-haspopup=dialog]").click();
			const settings = page.locator("dialog[open]");
			const analytics = settings.locator("input:not(:disabled)").first();
			assert.equal(await analytics.isChecked(), storage === "saved");
			await analytics.check();
			await settings.locator("button").last().click();
			await page.locator('article a[href="/en/contact"]').click();
			await page.locator("#contact-title").waitFor();
			assert.equal(await page.locator("dialog[open]").count(), 0);
			await page.locator("footer button[aria-haspopup=dialog]").click();
			assert.ok(await analytics.isChecked());
			assert.deepEqual(errors, []);
			await page.close();
		}
	} finally {
		await browser.close();
	}
});
