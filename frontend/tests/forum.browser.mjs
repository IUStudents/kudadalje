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
	const article = page.locator("#forum article").first();
	await article.locator('[data-action="edit"]').click();
	await article.locator("input").fill("Updated without storage");
	await button(article, en.forum.question.save).click();
	await article.locator("h3:focus").waitFor();
	await article.getByText("Updated without storage").waitFor();
	await article.locator('[data-action="delete"]').click();
	await button(
		page.getByRole("dialog"),
		en.forum.question.confirmDelete,
	).click();
	await page.getByText(en.forum.question.deleted).waitFor();
	await page
		.getByText("Storage unavailable.", { exact: false })
		.first()
		.waitFor();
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

async function ask(page, copy, text) {
	await button(page, copy.ask).click();
	await page.locator("#question-title:focus").fill(text);
	await button(page, copy.post).click();
	const heading = page.locator("#forum article h3:focus");
	await heading.waitFor();
	assert.equal(await heading.textContent(), text);
	return page.locator(
		`#${await heading.evaluate((el) => el.closest("article").id)}`,
	);
}

async function checkLayout(page, section) {
	for (const width of [360, 390, 768, 1024, 1440]) {
		await page.setViewportSize({ width, height: 860 });
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
			`overflow at ${width}`,
		);
		assert.ok(
			await section
				.locator("button,input,textarea")
				.evaluateAll(
					(els) =>
						els.length > 0 &&
						els.every((el) => el.offsetWidth >= 44 && el.offsetHeight >= 44),
				),
			`touch target at ${width}`,
		);
	}
	await page.setViewportSize({ width: 360, height: 860 });
}

for (const [username, theme, prefix, dict] of [
	["adnanh", "light", "/en", en],
	["emak", "light", "", bs],
	["ninamaric", "dark", "/en", en],
	["lejlabb", "dark", "", bs],
])
	test(`${username} can edit and delete in Posts and the forum, ${theme}, ${prefix || "bs"}`, async (t) => {
		const page = await setup(t, theme, 360);
		const copy = dict.forum.question;
		await page.goto(`${prefix}/login`);
		await login(page, username, !!prefix);
		await page.waitForURL(`**${prefix}/dashboard`);
		await page.goto(`${prefix}/universities/ibu#forum`);
		const original = "Ž".repeat(150);
		const article = await ask(page, copy, original);
		const date = await article.locator("time").getAttribute("datetime");
		const edit = article.locator('[data-action="edit"]');
		const remove = article.locator('[data-action="delete"]');
		assert.ok((await edit.getAttribute("aria-label")).includes(original));
		assert.ok((await remove.getAttribute("aria-label")).includes(original));
		const details = "Prva godina\n\n<em>Čemu?</em>";
		for (const surface of ["forum", "posts"]) {
			if (surface === "posts") {
				await page.goto(`${prefix}/dashboard`);
				await article.waitFor();
				assert.equal(
					await page
						.locator('article:not([id^="question-"]) [data-action]')
						.count(),
					0,
				);
				assert.ok((await article.textContent()).includes(details));
			}
			await checkLayout(page, article);
			const editBox = await edit.boundingBox();
			const countBox = await article
				.getByText(dict.forum.noReplies)
				.boundingBox();
			assert.ok(editBox.y >= countBox.y + countBox.height);
			await article.evaluate((el) => el.scrollIntoView({ block: "start" }));
			const position = await page.evaluate(() => scrollY);
			await edit.press("Enter");
			const title = article.locator("input:focus");
			await title.waitFor();
			assert.equal(await title.inputValue(), original);
			if (surface === "posts") {
				assert.equal(await page.evaluate(() => scrollY), position);
				assert.equal(
					await article.evaluate(
						(el) => el.closest('[role="tabpanel"]').hidden,
					),
					false,
				);
			}
			assert.ok((await title.boundingBox()).y >= 75);
			assert.equal(await edit.count(), 0);
			assert.ok(await button(article, copy.save).isDisabled());
			await checkLayout(page, article);
			await article
				.locator("textarea")
				.fill(surface === "forum" ? details : "");
			await article.locator("form").evaluate((form) => {
				form.requestSubmit();
				form.requestSubmit();
			});
			await article.locator("h2:focus,h3:focus").waitFor();
			await page
				.getByRole("status")
				.filter({ hasText: copy.updated })
				.waitFor();
			assert.equal(
				await article.locator("time").first().getAttribute("datetime"),
				date,
			);
			assert.equal(await article.locator("time").count(), 2);
			assert.ok(
				(await article.ariaSnapshot()).includes(
					copy.editedDate.split("{")[0].trim(),
				),
			);
			assert.equal(await article.locator("em").count(), 0);
			await remove.click();
			const dialog = page.getByRole("dialog");
			await dialog.locator("button:focus").waitFor();
			assert.equal(
				await dialog.locator("button:focus").textContent(),
				copy.cancel,
			);
			assert.equal(await dialog.locator("strong").textContent(), original);
			assert.ok(
				await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
			);
			await page.keyboard.press("Escape");
			await article.locator('[data-action="delete"]:focus').waitFor();
		}
		await remove.click();
		await button(page.getByRole("dialog"), copy.confirmDelete).click();
		await page.getByRole("status").filter({ hasText: copy.deleted }).waitFor();
		if (username === "adnanh")
			await page.locator('main a[href="/en/universities"]:focus').waitFor();
		await page.goto(`${prefix}/universities/ibu#forum`);
		await page.getByText(dict.forum.empty.heading).waitFor();
		const last = await ask(page, copy, "Final?");
		await last.locator('[data-action="delete"]').click();
		await button(page.getByRole("dialog"), copy.confirmDelete).click();
		await page.locator("#forum button:focus").waitFor();
		assert.equal(
			await page.locator("#forum button:focus").textContent(),
			copy.ask,
		);
		await page.getByText(dict.forum.empty.heading).waitFor();
	});

async function exportedPosts(page) {
	await page.goto("/en/settings");
	await page.getByRole("tab", { name: "Account", exact: true }).click();
	const download = page.waitForEvent("download");
	await button(page, "Export my data").click();
	return JSON.parse(await readFile(await (await download).path(), "utf8"))
		.posts;
}

test("switching editors, validation, failed writes, retry, ownership, exports and deleted links", async (t) => {
	const page = await setup(t);
	const copy = en.forum.question;
	await page.goto("/en/login");
	await login(page, "adnanh");
	await page.waitForURL("**/en/dashboard");
	await page.goto("/en/universities/ius?faculty=fba#forum");
	const first = await ask(page, copy, "First?");
	const second = await ask(page, copy, "Second?");
	const id = await first.getAttribute("id");
	const edit = first.locator('[data-action="edit"]');
	const title = first.locator("input");
	const details = first.locator("textarea");
	const save = button(first, copy.save);
	await edit.click();
	await title.press("Escape");
	await first.locator('[data-action="edit"]:focus').waitFor();
	await edit.click();
	await title.fill(" First? ");
	assert.ok(await save.isDisabled());
	await title.fill("Unsaved");
	await title.press("Escape");
	await button(page, copy.keepEditing).click();
	assert.equal(await title.inputValue(), "Unsaved");
	await page.getByRole("tab", { name: "FENS" }).click();
	assert.equal(await title.inputValue(), "Unsaved");
	await second.locator('[data-action="edit"]').click();
	await button(page, copy.discardChanges).click();
	await second.locator("input:focus").waitFor();
	assert.equal(await page.locator("#forum form").count(), 1);
	assert.equal(await first.locator("h3").textContent(), "First?");
	await second.locator("input").fill("Draft");
	await button(page, copy.ask).click();
	await button(page, copy.discardChanges).click();
	await page.locator("#question-title:focus").fill("Draft");
	await edit.click();
	await button(page, copy.discard).click();
	await first.locator("input:focus").waitFor();
	await title.fill(" ");
	await save.click();
	await first.locator("input:focus").waitFor();
	await first.getByText(copy.required).waitFor();
	await title.fill("A".repeat(151));
	await details.fill("B".repeat(3001));
	await save.click();
	assert.equal(await first.locator('[aria-invalid="true"]').count(), 2);
	await title.fill(" Šta dalje? ");
	await details.fill("B".repeat(3000));
	await page.evaluate(() => {
		const iso = Date.prototype.toISOString;
		Date.prototype.toISOString = () => {
			Date.prototype.toISOString = iso;
			throw new Error("Simulate a failed timestamp write");
		};
	});
	await save.click();
	await first.getByText(copy.editError).waitFor();
	assert.equal(await details.inputValue(), "B".repeat(3000));
	await save.click();
	await first.locator("h3:focus").waitFor();
	assert.equal(await first.locator("h3").textContent(), "Šta dalje?");
	const posts = await exportedPosts(page);
	assert.deepEqual(
		posts.map((p) => p.title),
		["Second?", "Šta dalje?"],
	);
	assert.equal(posts[1].id, id);
	assert.ok(posts[1].updatedAt);
	await logout(page);
	const direct = `/en/universities/ius?faculty=fba#${id}`;
	await page.goto(direct);
	await first.locator("h3:focus").waitFor();
	assert.equal(await first.locator("[data-action]").count(), 0);
	assert.equal(
		await first.locator("time").last().getAttribute("datetime"),
		posts[1].updatedAt,
	);
	await page.goto("/en/login");
	await login(page, "emak");
	await page.waitForURL("**/en/dashboard");
	await page.goto(direct);
	await first.locator("h3:focus").waitFor();
	assert.equal(await first.locator("[data-action]").count(), 0);
	await logout(page);
	await login(page, "adnanh");
	await page.waitForURL("**/en/dashboard");
	await page.goto(direct);
	await first.locator("h3:focus").waitFor();
	const history = await page.evaluate(() => window.history.length);
	await first.locator('[data-action="delete"]').click();
	const dialog = page.getByRole("dialog");
	await button(dialog, copy.cancel).click();
	await first.locator('[data-action="delete"]:focus').waitFor();
	await first.locator('[data-action="delete"]').click();
	// Fail only the next removal from this tab's question array.
	await page.evaluate((id) => {
		const filter = Array.prototype.filter;
		Array.prototype.filter = function (...args) {
			if (this[1]?.id === id && this[1]?.universitySlug === "ius") {
				Array.prototype.filter = filter;
				throw new Error("Simulate a failed delete");
			}
			return filter.apply(this, args);
		};
	}, id);
	await button(dialog, copy.confirmDelete).click();
	await dialog.getByText(copy.deleteError).waitFor();
	assert.equal(await first.count(), 1);
	await button(dialog, copy.confirmDelete).evaluate((el) => {
		el.click();
		el.click();
	});
	await page.waitForURL("**/en/universities/ius?faculty=fba#forum");
	assert.equal(await page.evaluate(() => window.history.length), history);
	await page.getByText(copy.deleted).waitFor();
	assert.equal(await first.count(), 0);
	assert.deepEqual(
		(await exportedPosts(page)).map((p) => p.title),
		["Second?"],
	);
	// Hold client scripts until the server-rendered forum is visible.
	const gate = Promise.withResolvers();
	await page.route("**/*.js", async (route) => {
		await gate.promise;
		await route.continue();
	});
	await page.goto(direct, { waitUntil: "commit" });
	try {
		await page.locator("#forum-heading").waitFor();
		assert.equal(await page.locator("#question-status").textContent(), "");
	} finally {
		gate.resolve();
	}
	await page.getByText(copy.unavailable).waitFor();
	assert.ok(
		await page
			.locator("#forum-heading")
			.evaluate(
				(el) =>
					el.getBoundingClientRect().top >= 0 &&
					el.getBoundingClientRect().top < innerHeight,
			),
	);
});

test("deletion moves focus forward, then backward, then to the empty forum action", async (t) => {
	const page = await setup(t);
	const copy = en.forum.question;
	await page.goto("/en/login");
	await login(page, "emak");
	await page.waitForURL("**/en/dashboard");
	await page.goto("/en/universities/ssst#forum");
	const cards = [];
	for (const text of ["Oldest", "Second oldest", "Second newest", "Newest"])
		cards.unshift(await ask(page, copy, text));
	for (const [index, next] of [
		[1, 2],
		[0, 2],
		[3, 2],
		[2, null],
	]) {
		await cards[index].locator('[data-action="delete"]').click();
		await button(page.getByRole("dialog"), copy.confirmDelete).click();
		await cards[index].waitFor({ state: "detached" });
		if (next !== null) await cards[next].locator("h3:focus").waitFor();
		else await page.locator("#forum button:focus").waitFor();
	}
});
