// Run with Playwright on NODE_PATH against the built frontend.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import bs from "../content/locale/bs/common.json" with { type: "json" };
import en from "../content/locale/en/common.json" with { type: "json" };

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://localhost:8080";
const user = {
	id: "u1",
	username: "member",
	firstName: "First",
	lastName: "Member",
	email: "member@example.org",
	role: "student",
	locale: "en",
	avatarUrl: null,
};

async function setup(t, reducedMotion = "reduce") {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const page = await browser.newPage({ baseURL, reducedMotion });
	page.setDefaultTimeout(5000);
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	t.after(() => assert.deepEqual(errors, []));
	await page.addInitScript(() =>
		localStorage.setItem(
			"kudadalje-cookie-preferences-v1",
			JSON.stringify({ analytics: false, marketing: false }),
		),
	);
	await page.route("**/api/auth/me", (route) =>
		route.fulfill({ status: 401, json: {} }),
	);
	return page;
}

function controls(page, copy) {
	const header = page.locator("header");
	return {
		trigger: header.getByRole("button", {
			name: copy.header.search,
			exact: true,
		}),
		input: header.getByRole("searchbox", { name: copy.searchPlaceholder }),
		clear: header.getByRole("button", { name: copy.clearSearch }),
		quiz: header.getByRole("link", { name: copy.header.quiz, exact: true }),
	};
}

test("keyboard, clear, dismissal and homepage search", async (t) => {
	const page = await setup(t);
	await page.goto("/en/about");
	await page.locator('header a[href="/en/login"]:visible').waitFor();
	const { trigger, input, clear, quiz } = controls(page, en);
	assert.equal(await input.count(), 0);
	await trigger.press("Enter");
	await input.waitFor();
	assert.ok(await input.evaluate((el) => el === document.activeElement));
	assert.equal(await trigger.getAttribute("aria-expanded"), "true");
	await input.fill("Sarajevo");
	const clearBox = await clear.boundingBox();
	assert.deepEqual([clearBox.width, clearBox.height], [44, 44]);
	assert.equal(clearBox.y + clearBox.height / 2, 36);
	await input.press("Enter");
	assert.equal(await input.inputValue(), "Sarajevo");
	assert.equal(new URL(page.url()).pathname, "/en/about");
	await input.press("Tab");
	assert.ok(await clear.evaluate((el) => el.matches(":focus-visible")));
	await clear.press("Enter");
	assert.equal(await input.inputValue(), "");
	assert.ok(await input.evaluate((el) => el === document.activeElement));
	await input.fill("UNSA");
	await clear.click();
	assert.equal(await input.inputValue(), "");
	assert.ok(await input.evaluate((el) => el === document.activeElement));
	await input.fill("IUS");
	await input.press("Escape");
	assert.equal(await input.inputValue(), "");
	await input.press("Escape");
	assert.ok(await trigger.evaluate((el) => el === document.activeElement));
	assert.equal(await trigger.getAttribute("aria-expanded"), "false");
	await trigger.click();
	await input.fill("UNSA");
	await page.locator("h1").click();
	assert.equal(await input.count(), 0);
	await trigger.click();
	assert.equal(await input.inputValue(), "");
	await input.press("Tab");
	assert.equal(await input.count(), 0);
	await trigger.click();
	await quiz.click();
	await page.waitForURL("**/en/quiz");
	assert.equal(await input.count(), 0);
	await trigger.click();
	await page.setViewportSize({ width: 1023, height: 800 });
	await page.locator("header search[inert]").waitFor({ state: "attached" });
	for (const width of [1023, 768, 360]) {
		await page.setViewportSize({ width, height: 800 });
		assert.equal(await trigger.isVisible(), false);
	}
	await page.setViewportSize({ width: 1200, height: 800 });
	assert.equal(await trigger.getAttribute("aria-expanded"), "false");
	for (const [path, copy] of [
		["/", bs],
		["/en", en],
	]) {
		await page.goto(path);
		assert.equal(await controls(page, copy).trigger.count(), 0);
		const hero = page.getByRole("searchbox", { name: copy.searchPlaceholder });
		assert.equal(
			(await page.locator("main search form").boundingBox()).height,
			52,
		);
		await hero.fill("Test");
		assert.equal(
			await hero.evaluate((el) => getComputedStyle(el.form).outlineOffset),
			"2px",
		);
		await hero.press("Escape");
		assert.equal(await hero.inputValue(), "");
		assert.ok(await hero.isVisible());
	}
});

test("search grows left and preserves desktop header geometry", async (t) => {
	const page = await setup(t);
	for (const member of [false, true]) {
		if (member)
			await page.route("**/api/auth/me", (r) => r.fulfill({ json: { user } }));
		for (const [path, copy] of [
			["/about", bs],
			["/en/about", en],
		]) {
			await page.goto(path);
			await page
				.locator(
					member
						? `header button[aria-label^="${copy.header.account},"]`
						: 'header a[href$="/login"]:visible',
				)
				.waitFor();
			await page.evaluate(() => document.fonts.ready);
			const { trigger, input, quiz } = controls(page, copy);
			const header = page.locator("header");
			const positions = () =>
				header.evaluate((el) =>
					Array.from(
						el.querySelectorAll(
							":scope > div > a, a[hreflang], button[aria-pressed], :scope > div > div:last-child > *",
						),
					).map((item) => item.getBoundingClientRect().x),
				);
			for (const width of [1024, 1100, 1200, 1440, 1920]) {
				await page.setViewportSize({ width, height: 850 });
				const before = await positions();
				const start = await trigger.boundingBox();
				const quizStart = await quiz.boundingBox();
				await trigger.click();
				await input.waitFor();
				const box = await header.locator("form").boundingBox();
				const last = await quiz.boundingBox();
				const label = `${width} ${path} member=${member}`;
				const language = await header.locator("a[hreflang]").boundingBox();
				assert.equal(box.height, 48, label);
				assert.deepEqual(
					await input.evaluate((el) => {
						const style = getComputedStyle(el.form);
						return [
							style.outlineStyle,
							style.outlineWidth,
							style.outlineOffset,
						];
					}),
					["solid", "2px", "-2px"],
					label,
				);
				assert.ok(box.width <= 384 && box.width >= 175, label);
				if (width >= 1200) assert.ok(box.width > 350, label);
				assert.equal(start.width, 44, label);
				assert.equal(start.height, 44, label);
				assert.equal(start.y + start.height / 2, box.y + box.height / 2, label);
				assert.equal(language.x - start.x - start.width, 8, label);
				assert.equal(language.x - box.x - box.width, 20, label);
				assert.ok(
					last.x <= quizStart.x &&
						Math.abs(box.x - last.x - last.width - 24) < 0.1,
					label,
				);
				assert.deepEqual(await positions(), before, label);
				assert.equal((await header.boundingBox()).height, 72, label);
				assert.ok(
					await header.evaluate((el) => el.scrollWidth <= el.clientWidth),
					label,
				);
				await page.waitForFunction(
					(expected) =>
						document.querySelector("header input").placeholder === expected,
					box.width < 280 ? copy.header.search : copy.searchPlaceholder,
				);
				assert.equal(
					await header.evaluate(
						(el) => el.getAnimations({ subtree: true }).length,
					),
					0,
				);
				await input.press("Escape");
				assert.deepEqual(await positions(), before, label);
			}
			await header.locator("button[aria-pressed]").click();
		}
	}
});

test("animated search moves away from the language switch and returns to the icon", async (t) => {
	const page = await setup(t, "no-preference");
	await page.goto("/en/about");
	await page.locator('header a[href="/en/login"]:visible').waitFor();
	const { trigger, input } = controls(page, en);
	const start = await trigger.boundingBox();
	await trigger.click();
	await input.waitFor();
	const control = page.locator(".header-search-control");
	const finish = () =>
		control.evaluate(async (el) => {
			await Promise.all(el.getAnimations().map((a) => a.finished));
		});
	assert.equal(
		await control.evaluate((el) => getComputedStyle(el).transitionDuration),
		"0.25s",
	);
	await finish();
	assert.ok(await input.evaluate((el) => el === document.activeElement));
	const end = await page.locator("header form").boundingBox();
	assert.equal(end.width, 384);
	assert.equal(end.x + end.width, start.x + start.width - 12);
	await input.press("Escape");
	await finish();
	assert.deepEqual(await trigger.boundingBox(), start);
});
