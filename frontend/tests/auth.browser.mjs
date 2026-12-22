// Run against the frontend at BASE_URL with Playwright on NODE_PATH.
// The optional live flow is restricted to the local Caddy origin.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import bs from "../content/locale/bs/common.json" with { type: "json" };
import profileBs from "../content/locale/bs/profile.json" with { type: "json" };
import en from "../content/locale/en/common.json" with { type: "json" };
import profile from "../content/locale/en/profile.json" with { type: "json" };

const { chromium } = createRequire(import.meta.url)("playwright");
const baseURL = process.env.BASE_URL ?? "http://localhost:8080";
const live = process.env.RUN_LOCAL_AUTH === "true";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const account = (page) =>
	page.locator("header button[aria-controls]:not([aria-haspopup])");
async function setup(t, width = 1440) {
	const browser = await chromium.launch({ channel: "chrome" });

	const page = await browser.newPage({
		baseURL,
		viewport: { width, height: 860 },
		colorScheme: width < 600 ? "dark" : "light",
		reducedMotion: "reduce",
	});
	t.after(async () => {
		try {
			if (page.liveSession)
				await page.request.post("/api/auth/logout", { maxRedirects: 0 });
		} finally {
			await browser.close();
		}
	});
	// Tests that need activity register their own later, higher-priority route.
	if (!live)
		await page.route(/\/api\/users\/me\/(posts|replies|bookmarks)\?/, (route) =>
			route.fulfill({ json: { items: [], page: 1, pageSize: 20, total: 0 } }),
		);
	page.setDefaultTimeout(6000);
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (msg) => {
		if (/hydration|did not match/i.test(msg.text())) errors.push(msg.text());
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

test("local database login, profile, public navigation, refresh and logout", {
	skip: !live,
}, async (t) => {
	assert.equal(baseURL, "http://localhost:8080");
	const page = await setup(t);
	const requests = [];
	page.on("response", (response) => {
		const path = new URL(response.url()).pathname;
		if (path === "/api/auth/login" && response.ok()) page.liveSession = true;
		if (path === "/api/auth/logout" && response.status() === 303)
			page.liveSession = false;
		if (path.startsWith("/api/")) requests.push([path, response.status()]);
	});
	t.after(() => t.diagnostic(JSON.stringify(requests)));
	await page.goto("/en/login");
	await page.locator("#login-email").waitFor();
	assert.equal(await page.getByRole("combobox").count(), 0);
	assert.ok(
		process.env.KD_LOGIN_EMAIL && process.env.KD_LOGIN_PASSWORD,
		"Provide the local test account through the environment",
	);
	await page.locator("#login-email").fill(process.env.KD_LOGIN_EMAIL);
	await page.locator("#login-password").fill(process.env.KD_LOGIN_PASSWORD);
	assert.ok(
		await page.locator("#login-email").evaluate((el) => el.validity.valid),
	);
	const response = page.waitForResponse("**/api/auth/login");
	await page.locator("form button[type=submit]").click();
	assert.equal((await response).status(), 200);
	await page.waitForURL("**/en/dashboard");
	await page.getByRole("article").filter({ hasText: "@" }).waitFor();
	await page.locator("main [role=tabpanel]:visible h2").first().waitFor();
	await account(page).waitFor();
	assert.equal(
		await page
			.locator('header a[href="/en/login"],header a[href="/en/signup"]')
			.count(),
		0,
	);
	assert.deepEqual(requests, [
		["/api/auth/me", 401],
		["/api/auth/login", 200],
		["/api/auth/me", 200],
		["/api/users/me", 200],
		["/api/users/me/posts", 200],
	]);
	const universities = page.locator(
		'header nav:visible a[href="/en/universities"]',
	);
	await universities.hover();
	await page.waitForTimeout(200);
	assert.equal(requests.length, 5);
	await universities.click();
	await page.waitForURL("**/en/universities");
	await account(page).waitFor();
	await page.waitForLoadState("networkidle");
	assert.deepEqual(requests.slice(5), [["/api/auth/me", 200]]);
	await page.reload();
	await account(page).waitFor();
	await account(page).click();
	await page.getByRole("link", { name: profile.mine }).click();
	await page.getByRole("article").filter({ hasText: "@" }).waitFor();
	const beforeLogout = requests.length;
	await button(page.locator("main"), profile.logOut).click();
	await page.waitForURL("**/en/login");
	await page.locator("#login-email").waitFor();
	assert.deepEqual(
		requests
			.slice(beforeLogout)
			.filter(([path]) => path !== "/api/auth/logout"),
		[["/api/auth/me", 401]],
	);
});

const user = {
	id: "u1",
	username: "member",
	firstName: "First",
	lastName: "Member",
	email: "member@example.com",
	role: "student",
	locale: "en",
	avatarUrl: null,
};
const ok = (route) => route.fulfill({ json: { user } });
const guest = (route) => route.fulfill({ status: 401, json: { status: 401 } });
const focus = (page) =>
	page.evaluate(() => window.dispatchEvent(new Event("focus")));

test("one check per resolved navigation, deduplicated focus, no guest flash or stale private content", async (t) => {
	const page = await setup(t);
	let checks = 0,
		profiles = 0;
	let gate = Promise.withResolvers();
	let session = ok;
	await page.route("**/api/auth/me", async (route) => {
		checks++;
		await gate.promise;
		await session(route);
	});
	await page.route("**/api/users/me", (route) => {
		profiles++;
		return route.fulfill({
			json: {
				profile: { ...user, bio: null, createdAt: "2026-01-01T00:00:00Z" },
				savedQuiz: { quizResults: [] },
			},
		});
	});
	await page.goto("/en");
	await page.locator('header [role="status"]').waitFor();
	assert.equal(await page.locator('header a[href="/en/login"]').count(), 0);
	await focus(page);
	gate.resolve();
	await account(page).waitFor();
	assert.equal(checks, 1);
	await page.locator('header nav:visible a[href="/en/universities"]').click();
	await page.waitForURL("**/en/universities");
	await page.waitForLoadState("networkidle");
	assert.equal(checks, 2);
	await Promise.all([page.waitForResponse("**/api/auth/me"), page.goBack()]);
	await page.waitForURL("**/en");
	await page.waitForLoadState("networkidle");
	assert.equal(checks, 3);
	await Promise.all([page.waitForResponse("**/api/auth/me"), page.goForward()]);
	await page.waitForURL("**/en/universities");
	await page.waitForLoadState("networkidle");
	assert.equal(checks, 4);
	await account(page).click();
	gate = Promise.withResolvers();
	await page.getByRole("link", { name: profile.mine }).click();
	await page.waitForURL("**/en/dashboard");
	await page.getByText(profile.dashboard.loading).waitFor();
	assert.equal(profiles, 0);
	await account(page).waitFor();
	gate.resolve();
	await page.getByRole("article").filter({ hasText: "@" }).waitFor();
	assert.equal(checks, 5);
	assert.equal(profiles, 1);
	await Promise.all([page.waitForResponse("**/api/auth/me"), page.goBack()]);
	await page.waitForLoadState("networkidle");
	await Promise.all([page.waitForResponse("**/api/auth/me"), page.goForward()]);
	await page.getByRole("article").filter({ hasText: "@" }).waitFor();
	assert.equal(checks, 7);
	assert.equal(profiles, 1);
	session = guest;
	await focus(page);
	await page.waitForURL("**/en/login");
	await page.locator("#login-email").waitFor();
	assert.equal(await page.locator("main article").count(), 0);
});

for (const [prefix, dict] of [
	["", bs],
	["/en", en],
])
	test(`mobile ${prefix || "bs"} session failures, retry, identity and header logout`, async (t) => {
		const page = await setup(t, 360);
		let session = (route) => route.fulfill({ status: 503, json: {} });
		await page.route("**/api/auth/me", (route) => session(route));
		await page.route("**/api/auth/logout", (route) => {
			session = guest;
			return route.fulfill({ status: 303, headers: { location: "/" } });
		});
		await page.addInitScript(() =>
			sessionStorage.setItem("kudadalje.demo-profile", "emak"),
		);
		await page.goto(`${prefix}/universities/ius`);
		const retry = button(page, dict.header.retrySession);
		await retry.waitFor();
		assert.equal(
			await page.locator(`header a[href="${prefix}/login"]`).count(),
			0,
		);
		session = ok;
		await retry.click();
		await account(page).waitFor();
		assert.match(
			await account(page).getAttribute("aria-label"),
			/First Member/,
		);
		assert.equal(
			await page.locator(`header a[href="${prefix}/signup"]`).count(),
			0,
		);
		await account(page).click();
		await page.getByText("@member", { exact: true }).waitFor();
		assert.equal(
			await page.locator(`header a[href="${prefix}/settings"]`).count(),
			0,
		);
		await page.locator('header button:has(use[href$="#logout"])').click();
		await page.waitForURL(`**${prefix}/login`);
		await page.locator("#login-email").waitFor();
		await button(page, dict.header.menu).click();
		await page.locator(`dialog a[href="${prefix}/login"]`).waitFor();
		await page.locator(`dialog a[href="${prefix}/signup"]`).waitFor();
	});

test("profile retry, account switch, failed logout and expiry keep private data scoped to its owner", async (t) => {
	const page = await setup(t);
	let current = user;
	let profiles = 0;
	let logoutAttempts = 0;
	await page.route("**/api/auth/me", (route) =>
		current ? route.fulfill({ json: { user: current } }) : guest(route),
	);
	await page.route("**/api/users/me", (route) => {
		if (++profiles === 1) return route.fulfill({ status: 503, json: {} });
		return route.fulfill({
			json: {
				profile: { ...current, bio: null, createdAt: "2026-01-01T00:00:00Z" },
				savedQuiz: { quizResults: [] },
			},
		});
	});
	await page.route("**/api/auth/logout", (route) => {
		if (++logoutAttempts === 1) return route.fulfill({ status: 503, json: {} });
		current = null;
		return guest(route);
	});
	await page.goto("/en/dashboard");
	const main = page.locator("main");
	await button(main, profile.dashboard.retry).click();
	await main.getByText(user.email).waitFor();
	current = {
		...user,
		id: "u2",
		email: "second@example.com",
		firstName: "Second",
	};
	await focus(page);
	await main.getByText(current.email).waitFor();
	assert.equal(await main.getByText(user.email).count(), 0);
	await button(main, profile.logOut).click();
	await main.getByRole("alert").waitFor();
	await main.getByText(current.email).waitFor();
	await button(main, profile.logOut).click();
	await page.waitForURL("**/en/login");
	await page.locator("#login-email").waitFor();
	assert.equal(profiles, 3);
	assert.equal(logoutAttempts, 2);
});

test("an expired profile request clears the account and returns to localized login", async (t) => {
	const page = await setup(t);
	let session = ok;
	await page.route("**/api/auth/me", (route) => session(route));
	await page.route("**/api/users/me", (route) => {
		session = guest;
		return guest(route);
	});
	await page.goto("/dashboard");
	await page.waitForURL("**/login");
	await page.locator("#login-email").waitFor();
	assert.equal(await account(page).count(), 0);
});

for (const [prefix, copy, width] of [
	["", profileBs, 360],
	["/en", profile, 1440],
])
	test(`${prefix || "bs"} dashboard activity loads on demand, paginates and recovers`, async (t) => {
		const page = await setup(t, width);
		const requests = [];
		let repliesFail = true;
		await page.route("**/api/auth/me", ok);
		await page.route("**/api/users/me", (route) =>
			route.fulfill({
				json: {
					profile: { ...user, bio: null, createdAt: "2026-01-01T00:00:00Z" },
					savedQuiz: { quizResults: [] },
				},
			}),
		);
		await page.route(/\/api\/users\/me\/(posts|replies)\?/, (route) => {
			const url = new URL(route.request().url());
			const section = url.pathname.split("/").at(-1);
			const number = Number(url.searchParams.get("page"));
			requests.push(`${section}:${number}`);
			const shared = { body: "Body", createdAt: "2026-12-20T10:00:00.000Z" };
			if (section === "posts")
				return route.fulfill({
					json: {
						items: [
							{
								...shared,
								id: `q${number}`,
								universitySlug: number === 1 ? "ius" : "not-in-catalog",
								title: `Question ${number}`,
								status: number === 1 ? "visible" : "pending",
								replyCount: 3,
							},
						],
						page: number,
						pageSize: 1,
						total: 2,
					},
				});
			if (repliesFail) return route.fulfill({ status: 503, json: {} });
			return route.fulfill({
				json: {
					items: [
						{
							...shared,
							id: "r1",
							status: "visible",
							question: { id: "q9", title: "Asked", universitySlug: "ius" },
						},
					],
					page: 1,
					pageSize: 20,
					total: 1,
				},
			});
		});
		const open = (tab) =>
			width < 1024
				? page.locator("main select").selectOption(tab)
				: page.getByRole("tab", { name: copy[tab], exact: true }).click();

		await page.goto(`${prefix}/dashboard`);
		const panel = page.locator("main [role=tabpanel]:visible");
		await panel.getByRole("heading", { name: "Question 1" }).waitFor();
		assert.deepEqual(requests, ["posts:1"]);
		await panel.locator(`a[href="${prefix}/universities/ius#forum"]`).waitFor();
		assert.equal(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= window.innerWidth,
			),
			true,
		);

		const next = button(panel, copy.dashboard.next);
		await next.click();
		await panel.getByRole("heading", { name: "Question 2" }).waitFor();
		await panel.getByText(copy.dashboard.pending).waitFor();
		assert.equal(await panel.locator("li a").count(), 0);
		assert.equal(await next.getAttribute("aria-disabled"), "true");
		assert.ok(await next.evaluate((el) => el === document.activeElement));
		await next.click({ force: true });
		assert.deepEqual(requests, ["posts:1", "posts:2"]);

		await open("replies");
		await panel.getByRole("alert").waitFor();
		repliesFail = false;
		await button(panel, copy.dashboard.retry).click();
		await panel.getByRole("heading", { name: "Asked" }).waitFor();
		assert.deepEqual(requests.slice(2), ["replies:1", "replies:1"]);
		if (process.env.SHOTS)
			await page.screenshot({
				path: `${process.env.SHOTS}/${width}.png`,
				fullPage: true,
			});
	});

test("an expired activity request returns to login", async (t) => {
	const page = await setup(t);
	let session = ok;
	await page.route("**/api/auth/me", (route) => session(route));
	await page.route("**/api/users/me", (route) =>
		route.fulfill({
			json: {
				profile: { ...user, bio: null, createdAt: "2026-01-01T00:00:00Z" },
				savedQuiz: { quizResults: [] },
			},
		}),
	);
	await page.route("**/api/users/me/posts?*", (route) => {
		session = guest;
		return guest(route);
	});
	await page.goto("/en/dashboard");
	await page.waitForURL("**/en/login");
	await page.locator("#login-email").waitFor();
	assert.equal(await account(page).count(), 0);
});

test("dashboard bookmarks are localized and link only to known pages", async (t) => {
	const page = await setup(t);
	const requests = [];
	await page.route("**/api/auth/me", ok);
	await page.route("**/api/users/me", (route) =>
		route.fulfill({
			json: {
				profile: { ...user, bio: null, createdAt: "2026-01-01T00:00:00Z" },
				savedQuiz: { quizResults: [] },
			},
		}),
	);
	const item = (type, name, universitySlug, facultySlug, programSlug) => ({
		type,
		id: name,
		name,
		universitySlug,
		facultySlug,
		programSlug,
		createdAt: "2026-12-20T10:00:00.000Z",
	});
	await page.route("**/api/users/me/bookmarks?*", (route) => {
		requests.push(new URL(route.request().url()).search);
		return route.fulfill({
			json: {
				items: [
					item("university", "Uni", "unsa", null, null),
					item("faculty", "Fac", "unsa", "etf", null),
					item("program", "Prog", "unsa", "etf", "razvoj-softvera"),
					item("program", "Unknown", "unsa", "etf", "not-in-catalog"),
				],
				page: 1,
				pageSize: 20,
				total: 4,
			},
		});
	});
	for (const [prefix, copy, locale] of [
		["", profileBs, "bs"],
		["/en", profile, "en"],
	]) {
		await page.goto(`${prefix}/dashboard`);
		await page.getByRole("tab", { name: copy.bookmarks, exact: true }).click();
		const panel = page.locator("main [role=tabpanel]:visible");
		await panel.getByRole("heading", { name: "Unknown" }).waitFor();
		assert.equal(requests.at(-1), `?page=1&locale=${locale}`);
		assert.deepEqual(
			await panel
				.locator("li a")
				.evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
			[
				`${prefix}/universities/unsa`,
				`${prefix}/universities/unsa?faculty=etf#faculty`,
				`${prefix}/programs/unsa/etf/razvoj-softvera`,
			],
		);
	}
	if (process.env.SHOTS)
		await page.screenshot({
			path: `${process.env.SHOTS}/bookmarks.png`,
			fullPage: true,
		});
});
