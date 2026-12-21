// Run against the production preview with Playwright on NODE_PATH.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const button = (page, name) => page.getByRole("button", { name, exact: true });
async function setup(t, colorScheme = "light", width = 1440) {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const page = await browser.newPage({
		baseURL,
		colorScheme,
		reducedMotion: "reduce",
		viewport: { width, height: 860 },
	});
	page.setDefaultTimeout(5000);
	const errors = [];
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => {
		if (/hydration|did not match/i.test(m.text())) errors.push(m.text());
	});
	t.after(() => assert.deepEqual(errors, []));
	await page.route("https://fonts.**/*", (r) => r.abort());
	await page.addInitScript(() =>
		localStorage.setItem(
			"kudadalje-cookie-preferences-v1",
			JSON.stringify({ analytics: false, marketing: false }),
		),
	);
	return page;
}
async function login(page, username, english = true) {
	await page
		.getByRole("combobox", { name: english ? "Demo account" : "Demo račun" })
		.selectOption(username);
	await button(
		page,
		english ? "Open demo profile" : "Otvori demo profil",
	).click();
}
async function logout(page) {
	await page.getByRole("button", { name: /^Open account,/ }).click();
	await button(page, "Log out").click();
	await page.waitForURL("**/en/login");
}

test("guest login returns once, draft survives faculty change, dashboard and account download share the same thread", async (t) => {
	const page = await setup(t);
	const copy = en.forum.question;
	await page.goto("/en/universities/ius?faculty=fba#forum");
	await page.locator("main h1 + a").waitFor();
	await page.getByRole("link", { name: en.forum.signIn }).click();
	await login(page, "adnanh");
	await page.waitForURL("**/en/universities/ius?faculty=fba#forum");
	const title = page.locator("#question-title"),
		body = page.locator("#question-content");
	await page.locator("#question-title:focus").waitFor();
	await title.press("Escape");
	await page.locator("#forum button:focus").waitFor();
	await page.reload();
	await button(page, copy.ask).click();
	await button(page, copy.post).click();
	assert.equal(
		await page.locator("#question-title-error").textContent(),
		copy.required,
	);
	assert.ok(await title.evaluate((el) => el === document.activeElement));
	await title.fill("A".repeat(151));
	await body.fill("B".repeat(3001));
	await button(page, copy.post).click();
	assert.equal(await page.locator('#forum [aria-invalid="true"]').count(), 2);
	const headline = "Koliko traje studij? 🎓";
	const details = "Prva godina\n\n<i>Čime se bavite?</i>";
	await title.fill(headline);
	await body.fill(details);
	await page.getByRole("tab", { name: "FENS" }).click();
	assert.equal(await title.inputValue(), headline);
	await body.press("Escape");
	await button(page, copy.keep).click();
	assert.equal(await body.inputValue(), details);
	await button(page, copy.cancel).click();
	await button(page, copy.discard).click();
	await page.locator("#forum button:focus").waitFor();
	await button(page, copy.ask).click();
	assert.equal(await title.inputValue(), "");
	await title.fill(headline);
	await body.fill(details);
	assert.equal(await body.inputValue(), details);
	await page.locator("#forum form").evaluate((form) => {
		form.requestSubmit();
		form.requestSubmit();
	});
	const article = page.locator('#forum article[id^="question-"]');
	await article.locator("h3:focus").waitFor();
	assert.equal(await article.count(), 1);
	const feedback = page.getByRole("status").filter({ hasText: copy.success });
	await feedback.waitFor();
	assert.ok((await feedback.boundingBox()).y >= 80);
	assert.ok((await article.locator("h3").boundingBox()).y < 860);
	assert.equal(await article.locator("p").textContent(), details);
	assert.equal(await article.locator("i").count(), 0);
	assert.equal(
		await page.locator("#forum article").first().getAttribute("id"),
		await article.getAttribute("id"),
	);
	const id = await article.getAttribute("id");
	await page.goto("/dashboard");
	const link = page.locator(`a[href="/universities/ius#${id}"]`);
	await link.waitFor();
	assert.ok(
		(
			await page.locator("main article").filter({ has: link }).textContent()
		).includes(details),
	);
	await link.click();
	await article.locator("h3:focus").waitFor();
	await page.reload();
	await article.locator("h3:focus").waitFor();
	assert.equal(await article.locator("h3").textContent(), headline);
	assert.ok((await article.boundingBox()).y >= 80);
	await page.goto("/en/settings");
	await page.getByRole("tab", { name: "Account", exact: true }).click();
	const downloaded = page.waitForEvent("download");
	await button(page, "Export my data").click();
	const data = JSON.parse(
		await readFile(await (await downloaded).path(), "utf8"),
	);
	assert.equal(data.posts.length, 1);
	assert.equal(data.posts[0].content, details);
	await logout(page);
	await page.goto("/en/universities/ius");
	await article.waitFor();
	await page.goto("/en/login");
	await login(page, "emak");
	await page.waitForURL("**/en/dashboard");
	await page.locator("main article").first().waitFor();
	assert.equal(await page.getByText(headline).count(), 0);
	await logout(page);
	await login(page, "adnanh");
	await page.waitForURL("**/en/dashboard");
	await page.goto("/en/settings");
	await page.getByRole("tab", { name: "Account", exact: true }).click();
	await button(page, "Delete account").click();
	await button(page.getByRole("dialog"), "Delete account").click();
	await page.waitForURL("**/en/login");
	await page.goto("/en/universities/ius");
	await page.locator("#entrance").waitFor();
	assert.equal(await article.count(), 0);
});

for (const theme of ["light", "dark"])
	test(`title-only questions and accessible form layouts in BS/EN, ${theme}`, async (t) => {
		const page = await setup(t, theme, 360);
		for (const [prefix, dict, slug, username] of [
			["", bs, "ssst", "ninamaric"],
			["/en", en, "ibu", "lejlabb"],
		]) {
			const copy = dict.forum.question;
			if (!prefix) {
				await page.goto("/login");
				await login(page, username, false);
				await page.waitForURL("**/dashboard");
			} else {
				await page.goto("/en/dashboard");
				await logout(page);
				await login(page, username);
				await page.waitForURL("**/en/dashboard");
			}
			await page.goto(`${prefix}/universities/${slug}#forum`);
			await page.getByText(dict.forum.empty.heading).waitFor();
			await button(page, copy.ask).click();
			const title = page.getByRole("textbox", { name: copy.title });
			await title.waitFor();
			assert.equal(await title.getAttribute("required"), "");
			const formTree = await page.locator("#forum form").ariaSnapshot();
			assert.ok(
				formTree.includes(copy.title) && formTree.includes(copy.content),
			);
			const counter = prefix ? "0 / 3,000" : "0 / 3.000";
			assert.equal(
				await page.locator("#question-content-count").textContent(),
				counter,
			);
			await title.press("Tab");
			await page.locator("#question-content:focus").waitFor();
			await page.keyboard.press("Shift+Tab");
			await page.locator("#question-title:focus").waitFor();
			assert.equal(
				await page
					.getByRole("textbox", { name: copy.content })
					.getAttribute("required"),
				null,
			);
			for (const width of [360, 390, 768, 1024, 1440]) {
				await page.setViewportSize({ width, height: 860 });
				assert.ok(
					await page.evaluate(
						() => document.documentElement.scrollWidth <= innerWidth,
					),
				);
				const form = page.locator("#forum form");
				assert.ok(
					await form
						.locator("button,input,textarea")
						.evaluateAll((els) =>
							els.every((el) => el.offsetWidth >= 44 && el.offsetHeight >= 44),
						),
				);
				if (process.env.SCREENSHOTS && [360, 1440].includes(width))
					await form.screenshot({
						path: `${process.env.SCREENSHOTS}/forum-${theme}-${slug}-${width}.png`,
					});
			}
			await page.setViewportSize({ width: 360, height: 860 });
			await title.fill("Ž".repeat(150));
			await title.press("Enter");
			const article = page.locator("#forum article");
			await article.locator("h3:focus").waitFor();
			assert.equal(await article.locator("p").count(), 0);
			assert.equal(await page.getByText(dict.forum.empty.heading).count(), 0);
			assert.ok(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			);
			await page.goto("/universities/unsa");
			await page.locator("#thread-1").waitFor();
			assert.equal(
				await page.locator('#forum article[id^="question-"]').count(),
				0,
			);
			await page.locator("#thread-1 li button").first().click();
			await page.locator("#thread-1 li li").first().waitFor();
		}
	});

test("blocked storage remains usable, failed submission preserves text for retry", async (t) => {
	const page = await setup(t);
	await page.addInitScript(() =>
		Object.defineProperty(window, "sessionStorage", {
			get() {
				throw new Error("Blocked");
			},
		}),
	);
	await page.goto("/en/universities/ius#forum");
	await page.getByRole("link", { name: en.forum.signIn }).click();
	await login(page, "emak");
	await page.locator("#question-title:focus").waitFor();
	await page
		.getByText("Storage unavailable.", { exact: false })
		.first()
		.waitFor();
	await page.locator("#question-title").fill("Retry?");
	await page.evaluate(() => {
		const uuid = crypto.randomUUID.bind(crypto);
		crypto.randomUUID = () => {
			crypto.randomUUID = uuid;
			throw new Error("Unavailable");
		};
	});
	await button(page, en.forum.question.post).click();
	await page.getByText(en.forum.question.error).waitFor();
	assert.equal(await page.locator("#question-title").inputValue(), "Retry?");
	await button(page, en.forum.question.post).click();
	await page.locator("#forum article h3:focus").waitFor();
});

test("bookmark return stays independent of questions and members-only profile edits stay private", async (t) => {
	const page = await setup(t);
	await page.goto("/en/universities/unsa?faculty=alu");
	await page.locator("main h1 + a").click();
	await login(page, "emak");
	await page.locator('main h1 + button[aria-pressed="true"]:focus').waitFor();
	assert.equal(new URL(page.url()).searchParams.get("faculty"), "alu");
	assert.equal(await page.locator("#forum form").count(), 0);
	await button(page, en.forum.question.ask).click();
	await page.locator("#question-title").fill("Question about art");
	await button(page, en.forum.question.post).click();
	const article = page.locator('#forum article[id^="question-"]');
	await article.locator("h3:focus").waitFor();
	await page.evaluate(() => {
		const key = "kudadalje.accounts.v2";
		const accounts = JSON.parse(sessionStorage.getItem(key));
		const owner = accounts.find((a) => a.profile.username === "emak");
		owner.visibility = "members";
		owner.profile.firstName = "MembersOnly";
		sessionStorage.setItem(key, JSON.stringify(accounts));
	});
	await page.reload();
	await article.getByRole("link", { name: /MembersOnly/ }).waitFor();
	await logout(page);
	await page.goto("/en/universities/unsa");
	await article.getByRole("link", { name: /Ema K\./ }).waitFor();
	assert.doesNotMatch(await article.textContent(), /MembersOnly/);
	await article.getByRole("link").click();
	await page.waitForURL("**/en/profile/emak?from=unsa");
	await page
		.getByText("Log in to view this member’s profile.", { exact: true })
		.waitFor();
	await page.locator('main a[href="/en/login"]').waitFor();
	assert.doesNotMatch(
		await page.locator("main").textContent(),
		/MembersOnly|Question about art/,
	);
});
