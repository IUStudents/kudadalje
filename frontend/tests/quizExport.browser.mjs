// Against npm run start, with Playwright on NODE_PATH. Optional EXPORT_DIR saves fixtures.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { PDFDocument } from "pdf-lib";
import bs from "../content/locale/bs/quiz.json" with { type: "json" };
import en from "../content/locale/en/quiz.json" with { type: "json" };
import questions from "../content/quiz/questions.json" with { type: "json" };
import { longOccupations, occupations } from "./quizFixtures.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const output = process.env.EXPORT_DIR;

async function setup(browser, lang, student, flat = false, authUser = null) {
	const page = await browser.newPage({
		baseURL,
		viewport: { width: student || authUser ? 1280 : 360, height: 800 },
		colorScheme: student || authUser ? "dark" : "light",
		reducedMotion: "reduce",
		hasTouch: !(student || authUser),
	});
	page.setDefaultTimeout(5500);
	const errors = [],
		assets = [];
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => {
		if (/hydration|did not match/i.test(m.text())) errors.push(m.text());
	});
	page.on("request", (r) => assets.push(r.url()));
	await page.route("https://fonts.**/*", (route) => route.abort());
	await page.route("**/api/auth/me", (route) =>
		authUser
			? route.fulfill({ json: { user: authUser } })
			: route.fulfill({ status: 401, json: { title: "Unauthorized" } }),
	);
	await page.route("**/api/quiz/recommendations", (route) =>
		route.fulfill({
			json: { occupations: flat ? longOccupations : occupations },
		}),
	);
	const quiz = {
		step: { kind: "results" },
		answers: Object.fromEntries(
			questions.questions.map(({ type, id }) => [
				id,
				flat ? 3 : ({ I: 5, R: 4, C: 3 }[type] ?? 1),
			]),
		),
		preferences: {
			subjects: ["math", "informatics"],
			language: flat ? "en" : "any",
			institutionType: flat ? "public" : "any",
			budget: flat ? 1000 : 7000,
		},
	};
	await page.addInitScript((result) => {
		localStorage.setItem(
			"kudadalje-cookie-preferences-v1",
			JSON.stringify({ analytics: false, marketing: false }),
		);
		sessionStorage.setItem("kudadalje.quiz.v1", JSON.stringify(result));
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: {
				writeText: async (text) => {
					window.clip = text;
				},
			},
		});
		Object.defineProperty(navigator, "share", {
			configurable: true,
			value: async (data) => {
				window.shared = data;
			},
		});
	}, quiz);
	const prefix = lang === "bs" ? "" : "/en";
	const { sharing: s, results } = lang === "bs" ? bs : en;
	await page.goto(`${prefix}/quiz`);
	const trigger = page.getByRole("button", {
		name: results.share,
		exact: true,
	});
	if (student) {
		await page.waitForFunction(() =>
			sessionStorage.getItem("kudadalje.accounts.v2"),
		);
		await page.evaluate(
			({ quiz, flat }) => {
				const accounts = JSON.parse(
					sessionStorage.getItem("kudadalje.accounts.v2"),
				);
				const account = accounts.find((a) => a.profile.username === "emak");
				if (flat) {
					account.profile.firstName = "ČĆŽŠĐčćžšđ".repeat(8);
					account.profile.lastName = "Ž".repeat(80);
				}
				account.quiz = quiz;
				sessionStorage.setItem(
					"kudadalje.accounts.v2",
					JSON.stringify(accounts),
				);
				sessionStorage.setItem("kudadalje.demo-profile", "emak");
			},
			{ quiz, flat },
		);
		await page.goto(`${prefix}/quiz`);
	}
	await trigger.click();
	const dialog = page.getByRole("dialog", { name: s.title });
	await dialog.waitFor();
	const button = (key) =>
		dialog.getByRole("button").filter({ hasText: s[key] });
	await dialog
		.getByText(
			student ||
				(authUser && (authUser.role === "user" || authUser.role === "student"))
				? s.namedPdf
				: s.anonymous,
		)
		.waitFor();
	assert.ok(!assets.some((a) => /\.ttf$|\/(pdf|png)-.*\.js/.test(a)));
	assets.length = 0;
	return { page, s, trigger, dialog, button, assets, errors };
}

async function download(context, lang, format, fixture) {
	const { page, button, s, dialog } = context;
	const [download] = await Promise.all([
		page.waitForEvent("download"),
		button(format).click(),
	]);
	assert.equal(
		download.suggestedFilename(),
		`kudadalje-${lang === "bs" ? "rezultati-kviza-bs" : "quiz-results-en"}.${format}`,
	);
	if (output) await download.saveAs(`${output}/${lang}-${fixture}.${format}`);
	const file = await readFile(await download.path());
	const link = dialog.getByRole("link", { name: s.openFile });
	const info = await link.evaluate(async (el) => {
		const blob = await (await fetch(el.href)).blob();
		if (blob.type === "image/png") {
			const bitmap = await createImageBitmap(blob);
			return [blob.type, bitmap.width, bitmap.height];
		}
		return [blob.type];
	});
	if (format === "png") {
		assert.deepEqual(info, ["image/png", 1080, 1350]);
		assert.equal(file.subarray(1, 4).toString(), "PNG");
	} else {
		assert.deepEqual(info, ["application/pdf"]);
		const pdf = await PDFDocument.load(file);
		const expectedPages = fixture === "overflow" ? 2 : 1;
		assert.equal(pdf.getPageCount(), expectedPages);
		for (let i = 0; i < expectedPages; i++) {
			const xObjects = pdf
				.getPage(i)
				.node.Resources()
				?.lookupMaybe(pdf.context.obj("XObject"), Object);
			assert.ok(xObjects, `Page ${i + 1} should embed watermark XObject`);
		}
		const { width, height } = pdf.getPage(0).getSize();
		assert.ok(Math.abs(width - 595) < 1 && Math.abs(height - 842) < 1);
		assert.equal(pdf.getTitle(), `${s.reportTitle} · KudaDalje.info`);
	}
	return file;
}
test("guest and student results share the same localized, anonymous summary", async (t) => {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	for (const lang of ["bs", "en"]) {
		let guestImage;
		for (const student of [false, true]) {
			const fixture = student ? "student" : "guest";
			await t.test(`${lang} ${fixture}`, async () => {
				const context = await setup(browser, lang, student);
				const { page, s, trigger, dialog, button, assets, errors } = context;
				try {
					if (output)
						await page.screenshot({
							path: `${output}/${lang}-${fixture}-dialog.png`,
						});
					for (const colorScheme of ["light", "dark"]) {
						await page.evaluate(
							(theme) =>
								document.documentElement.classList.toggle(
									"dark",
									theme === "dark",
								),
							colorScheme,
						);
						for (const width of [360, 390, 430, 639, 640, 768, 1024, 1440]) {
							await page.setViewportSize({ width, height: 800 });
							const bounds = await dialog.boundingBox();
							assert.ok(bounds.width === (width < 640 ? width : 480));
							if (width < 640)
								assert.ok(
									Math.abs(bounds.y + bounds.height - 800) < 1 &&
										bounds.width === width,
								);
							else
								assert.ok(
									Math.abs(bounds.x + bounds.width / 2 - width / 2) < 1,
								);
							assert.ok(
								await dialog.evaluate(
									(el) =>
										el.scrollWidth === el.clientWidth &&
										Array.from(el.querySelectorAll("button")).every(
											(b) => b.offsetHeight >= 44 && b.offsetWidth >= 44,
										),
								),
							);
						}
					}
					await page.setViewportSize({
						width: student ? 1280 : 360,
						height: 800,
					});
					await page.keyboard.press("Escape");
					await dialog.waitFor({ state: "hidden" });
					assert.ok(
						await trigger.evaluate((el) => el === document.activeElement),
					);
					await page.keyboard.press("Enter");
					assert.equal(await button("copyLink").count(), 0);
					assert.equal(await button("direct").count(), 0);
					await button("copy").click();
					await dialog.getByText(s.copied).waitFor();
					const { clip } = await page.evaluate(() => ({
						clip: window.clip,
					}));
					assert.equal(clip.split("\n").length, 4);
					assert.doesNotMatch(clip, /Ema|Kovačević|emak/);
					assert.match(clip, /99%/);
					const image = await download(context, lang, "png", fixture);
					if (student) assert.ok(image.equals(guestImage));
					else guestImage = image;
					assert.ok(!assets.some((a) => /\/pdf-.*\.js/.test(a)));
					await download(context, lang, "pdf", fixture);
					assert.ok(
						assets.every(
							(url) =>
								url.startsWith("blob:") ||
								url.startsWith(`${baseURL}/assets/`) ||
								url === `${baseURL}/favicon.svg`,
						),
						assets.join("\n"),
					);
					assert.deepEqual(errors, []);
				} finally {
					await page.close();
				}
			});
		}
	}
	await t.test(
		"long name, even interests, filter warnings and page continuation",
		async () => {
			const ctx = await setup(browser, "bs", true, true);
			await download(ctx, "bs", "png", "overflow");
			await download(ctx, "bs", "pdf", "overflow");
			await ctx.page.close();
		},
	);
});

test("sharing cancellation, clipboard denial, failure recovery and pending export cleanup", async (t) => {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const member = {
		id: "50000000-0000-4000-8000-000000000001",
		username: "demo_student",
		email: "demo.student@example.test",
		firstName: "Amina",
		lastName: "Demo",
		role: "student",
		locale: "en",
		avatarUrl: null,
	};
	const ctx = await setup(browser, "en", false, false, member);
	const { page, button, dialog, s, trigger } = ctx;
	let saveCalls = 0;
	await page.route("**/api/quiz/results", (route) => {
		saveCalls++;
		return route.fulfill({
			status: 201,
			json: {
				id: "AbCdEfGhIjKlMnOp",
				hollandCode: "IRC",
				createdAt: "2026-12-26T10:00:00.000Z",
				expiresAt: "2027-03-26T10:00:00.000Z",
			},
		});
	});
	await button("copyLink").click();
	await dialog.getByText(s.linkCopied).waitFor();
	assert.equal(saveCalls, 1);
	assert.equal(
		await page.evaluate(() => window.clip),
		`${baseURL}/en/quiz/results/AbCdEfGhIjKlMnOp`,
	);
	await button("copyLink").click();
	await dialog.getByText(s.linkCopied).waitFor();
	assert.equal(saveCalls, 1);
	await page.evaluate(() => {
		window.clip = undefined;
		Object.defineProperty(navigator, "share", {
			configurable: true,
			value: async () => {
				throw new DOMException("cancel", "AbortError");
			},
		});
	});
	await button("direct").click();
	assert.ok(await dialog.isVisible());
	assert.equal(await page.evaluate(() => window.clip), undefined);
	await page.evaluate(() => {
		Object.defineProperty(navigator, "share", { value: undefined });
	});
	await button("direct").click();
	await dialog.getByText(`${s.unavailable} ${s.copied}`).waitFor();
	await page.evaluate(() => {
		navigator.clipboard.writeText = async () => {
			throw new Error("denied");
		};
	});
	await button("copy").click();
	const field = dialog.getByRole("textbox");
	await field.focus();
	assert.equal(
		await field.inputValue(),
		await page.evaluate(() => window.clip),
	);
	assert.ok(
		await field.evaluate(
			(el) => el.selectionStart === 0 && el.selectionEnd === el.value.length,
		),
	);
	let count = 0;
	page.on("download", () => {
		count++;
	});
	for (const format of ["pdf", "png"]) {
		await page.route("**/*.ttf", (route) => route.abort(), { times: 1 });
		await button(format).click();
		await dialog.getByRole("alert").waitFor();
		assert.equal(await dialog.getByRole("alert").innerText(), s.failed);
		assert.equal(count, 0);
	}
	await download(ctx, "en", "pdf", "retry");
	assert.equal(count, 1);
	await page.evaluate(() => {
		const encode = HTMLCanvasElement.prototype.toBlob;
		HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
			window.resume = () => encode.call(this, callback, ...args);
		};
	});
	await button("png").click();
	await page.waitForFunction(() => !!window.resume);
	assert.equal(await button("png").getAttribute("aria-disabled"), "true");
	await button("png").evaluate((el) => el.click());
	await page.keyboard.press("Escape");
	await dialog.waitFor({ state: "hidden" });
	await page.evaluate(() => window.resume());
	await page.waitForFunction(
		() => document.documentElement.style.overflow !== "hidden",
	);
	await trigger.click();
	await page.keyboard.press("Tab");
	assert.ok(await dialog.evaluate((el) => el.contains(document.activeElement)));
	await page.mouse.click(5, 5);
	await dialog.waitFor({ state: "hidden" });
	assert.equal(count, 1);
});

test("shared result route renders anonymous results and handles expired links", async (t) => {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const page = await browser.newPage({
		baseURL,
		viewport: { width: 390, height: 800 },
		reducedMotion: "reduce",
	});
	await page.route("https://fonts.**/*", (route) => route.abort());
	await page.route("**/api/auth/me", (route) =>
		route.fulfill({ status: 401, json: { title: "Unauthorized" } }),
	);
	await page.route("**/api/quiz/results/valid-share-id*", (route) =>
		route.fulfill({
			json: {
				id: "valid-share-id",
				scores: { r: 75, i: 100, a: 0, s: 0, e: 0, c: 50 },
				preferences: {
					subjects: ["informatics"],
					institutionType: "any",
					language: "any",
					budget: 7000,
				},
				hollandCode: "IRC",
				quizVersion: 1,
				createdAt: "2026-12-26T10:00:00.000Z",
				expiresAt: "2027-03-26T10:00:00.000Z",
				occupations,
			},
		}),
	);
	await page.route("**/api/quiz/results/expired-share-id*", (route) =>
		route.fulfill({
			status: 410,
			json: {
				code: "quiz_result_expired",
				detail: "Quiz result link has expired",
			},
		}),
	);
	await page.goto("/en/quiz/results/valid-share-id");
	await page.getByRole("heading", { name: en.shared.heading }).waitFor();
	await page.getByText("Investigator + Doer").waitFor();
	await page.getByRole("button", { name: en.results.share }).click();
	const dialog = page.getByRole("dialog", { name: en.sharing.title });
	await dialog.waitFor();
	assert.equal(
		await dialog
			.getByRole("button")
			.filter({ hasText: en.sharing.copyLink })
			.count(),
		0,
	);
	await page.goto("/en/quiz/results/expired-share-id");
	await page.getByRole("heading", { name: en.shared.expiredTitle }).waitFor();
	await page.close();
});

test("a completed quiz uses the current account and excludes non-student identities", async (t) => {
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const ctx = await setup(browser, "bs", false);
	const { page, trigger, dialog, s } = ctx;
	for (const username of ["adnanh", "ninamaric", "lejlabb", "emak"]) {
		await page.evaluate((user) => {
			const accounts = JSON.parse(
				sessionStorage.getItem("kudadalje.accounts.v2"),
			);
			accounts.find((a) => a.profile.username === user).quiz = JSON.parse(
				sessionStorage.getItem("kudadalje.quiz.v1"),
			);
			sessionStorage.setItem("kudadalje.accounts.v2", JSON.stringify(accounts));
			sessionStorage.setItem("kudadalje.demo-profile", user);
		}, username);
		await page.reload();
		await trigger.click();
		await dialog
			.getByText(
				["emak", "adnanh"].includes(username) ? s.namedPdf : s.anonymous,
			)
			.waitFor();
		await download(ctx, "bs", "pdf", username);
	}
});
