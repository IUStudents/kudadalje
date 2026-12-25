// Run with Playwright on NODE_PATH against the built frontend.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import bs from "../content/locale/bs/common.json" with { type: "json" };
import auth from "../content/locale/en/auth.json" with { type: "json" };
import en from "../content/locale/en/common.json" with { type: "json" };

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://localhost:8080";
const switcher = (page) => page.locator("header a[hreflang]");

async function setup(t) {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
	page.setDefaultTimeout(5000);
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (/hydration|did not match/i.test(message.text()))
			errors.push(message.text());
	});
	t.after(() => assert.deepEqual(errors, []));
	await page.route("https://fonts.**/*", (route) => route.abort());
	await page.route("**/api/auth/me", (route) =>
		route.fulfill({ status: 401, json: {} }),
	);
	await page.addInitScript(() =>
		localStorage.setItem(
			"kudadalje-cookie-preferences-v1",
			JSON.stringify({ analytics: false, marketing: false }),
		),
	);
	return page;
}

async function checkLanguage(page, lang) {
	const copy = lang === "bs" ? bs : en;
	await page
		.locator(`html[lang="${lang}"] header a[hreflang]`)
		.waitFor({ timeout: 1500 });
	assert.equal(await switcher(page).innerText(), copy.header.languageCode);
	assert.equal(
		await switcher(page).getAttribute("aria-label"),
		copy.header.switchLanguage,
	);
	assert.equal(
		await switcher(page).getAttribute("title"),
		copy.header.switchLanguage,
	);
	assert.equal(
		await page.locator("header nav").first().getAttribute("aria-label"),
		copy.header.primaryNavLabel,
	);
}

async function change(page, path) {
	const link = switcher(page);
	assert.equal(await link.getAttribute("href"), path);
	await link.press("Enter");
	await page.waitForURL(new URL(path, baseURL).href);
	await checkLanguage(page, /^\/en(\/|$)/.test(path) ? "en" : "bs");
}

test("language follows the URL through keyboard navigation, history and refresh", async (t) => {
	const page = await setup(t);
	await page.goto("/");
	await page.locator('header a[href="/login"]:visible').waitFor();
	await checkLanguage(page, "bs");
	const start = await page.evaluate(() => performance.timeOrigin);
	await change(page, "/en");
	assert.equal(await page.evaluate(() => performance.timeOrigin), start);
	assert.equal(
		await page.locator("h1").innerText(),
		"Where to study in Sarajevo?",
	);
	await page.locator('footer a[href="/en/universities"]').first().waitFor();
	await page.goBack();
	await checkLanguage(page, "bs");
	await page.goForward();
	await checkLanguage(page, "en");
	await page.reload();
	await checkLanguage(page, "en");
	await change(page, "/");
});

test("faculty, hash, scroll and program identifiers survive a language change", async (t) => {
	const page = await setup(t);
	const path = "/universities/ius?faculty=fba#faculty";
	await page.goto(path);
	await page.locator('header a[href="/login"]:visible').waitFor();
	await page.evaluate(() => window.scrollTo(0, 360));
	await change(page, `/en${path}`);
	assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - 360) < 8);
	const program = "/programs/ius/fba/ekonomija";
	await page.goto(`/en${program}`);
	await change(page, program);
	assert.match(await page.title(), /^Ekonomija/);
});

test("comparison choices and quiz answers stay in place", async (t) => {
	const page = await setup(t);
	await page.goto("/compare");
	const university = page.locator("main select").first();
	await university.selectOption("ius");
	await change(page, "/en/compare");
	assert.equal(await university.inputValue(), "ius");
	await page.goto("/en/quiz");
	await page.getByRole("button", { name: "Start the quiz" }).click();
	await page.getByText("Love it", { exact: true }).click();
	await change(page, "/quiz");
	assert.equal(await page.locator("input[type=radio]:checked").count(), 1);
});

test("login and signup keep input and verification never repeats", async (t) => {
	const page = await setup(t);
	const email = "unfinished";
	await page.goto("/login");
	await page.locator("#login-email").fill(email);
	await page.locator("#login-email").blur();
	await change(page, "/en/login");
	assert.equal(await page.locator("#login-email").inputValue(), email);
	await page.getByText(auth.emailError, { exact: true }).waitFor();
	await page.goto("/signup");
	await page.locator('input[name="firstName"]').fill("Test");
	await change(page, "/en/signup");
	assert.equal(
		await page.locator('input[name="firstName"]').inputValue(),
		"Test",
	);
	let verifications = 0;
	await page.route("**/api/auth/verify-email", (route) => {
		verifications++;
		return route.fulfill({ json: { verified: true } });
	});
	await page.goto("/signup/verification?token=test");
	await page.waitForURL("**/signup/verification");
	await change(page, "/en/signup/verification");
	await page.getByText(auth.verification.success, { exact: true }).waitFor();
	await change(page, "/signup/verification");
	assert.equal(verifications, 1);
});

test("the switch fits with guest and member controls in both themes", async (t) => {
	const page = await setup(t);
	const user = {
		id: "u1",
		username: "member",
		firstName: "First",
		lastName: "Member",
		email: "test@example.org",
		role: "student",
		locale: "en",
		avatarUrl: null,
	};
	for (const member of [false, true]) {
		if (member)
			await page.route("**/api/auth/me", (r) => r.fulfill({ json: { user } }));
		await page.goto("/about");
		const identity = member
			? `header button[aria-label^="${bs.header.account},"], header button[aria-label^="${en.header.account},"]`
			: 'header a[href="/login"]:visible';
		await page.locator(identity).waitFor();
		for (const width of [360, 390, 768, 1024, 1440]) {
			await page.setViewportSize({ width, height: 850 });
			for (const lang of ["bs", "en"]) {
				await checkLanguage(page, lang);
				if (member) await page.locator(identity).waitFor();
				const link = switcher(page);
				const { width: w, height: h, x } = await link.boundingBox();
				assert.deepEqual([w, h], [44, 44]);
				const theme = page.locator("header button[aria-pressed]");
				assert.ok((await theme.boundingBox()).x >= x + w);
				assert.ok(
					await page
						.locator("header")
						.evaluate((el) => el.scrollWidth <= el.clientWidth),
					`${width} ${lang} ${member}`,
				);
				await theme.click();
				const dark = await theme.getAttribute("aria-pressed");
				let guestWidths = null;
				if (!member && width >= 1024) {
					guestWidths = await page
						.locator('header a[href$="/login"], header a[href$="/signup"]')
						.evaluateAll((els) =>
							els.map((el) => Math.round(el.getBoundingClientRect().width)),
						);
				}
				await link.click();
				await checkLanguage(page, lang === "bs" ? "en" : "bs");
				assert.equal(await theme.getAttribute("aria-pressed"), dark);
				if (guestWidths) {
					const afterWidths = await page
						.locator('header a[href$="/login"], header a[href$="/signup"]')
						.evaluateAll((els) =>
							els.map((el) => Math.round(el.getBoundingClientRect().width)),
						);
					assert.deepEqual(afterWidths, guestWidths, `${width} ${lang}`);
				}
			}
		}
	}
	await page.route("**/api/users/me", (r) =>
		r.fulfill({
			json: {
				profile: { ...user, bio: null, createdAt: "2026-01-01T00:00:00Z" },
				savedQuiz: { quizResults: [] },
			},
		}),
	);
	await page.route("**/api/users/me/bookmarks?*", (r) =>
		r.fulfill({ json: { items: [], page: 1, pageSize: 20, total: 0 } }),
	);
	await page.goto("/dashboard?tab=bookmarks");
	await page.locator("main article").first().waitFor();
	await change(page, "/en/dashboard?tab=bookmarks");
	await page.locator("main article").first().waitFor();
});

test("keeps the directory filter and the path on unknown pages", async (t) => {
	const page = await setup(t);
	await page.goto("/en/universities?view=forum");
	await page.getByRole("button", { name: "Private", exact: true }).click();
	await change(page, "/universities?view=forum");
	assert.equal(await page.locator("main article").count(), 3);
	await page.goto("/unknown-page");
	await change(page, "/en/unknown-page");
	await page.getByRole("heading", { name: en.notFound.heading }).waitFor();
});
