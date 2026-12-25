import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
export const baseURL = process.env.FORUM_TEST_URL;

export async function forumBrowser(t) {
	assert.equal(new URL(baseURL).hostname, "127.0.0.1");
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const issues = [];
	async function setup(width, colorScheme, role) {
		const context = await browser.newContext({
			baseURL,
			viewport: { width, height: 860 },
			colorScheme,
			reducedMotion: "reduce",
		});
		const page = await context.newPage();
		page.setDefaultTimeout(7500);
		await page.route("https://**/*", (route) => route.abort());
		await page.addInitScript(() =>
			localStorage.setItem(
				"kudadalje-cookie-preferences-v1",
				JSON.stringify({ analytics: false, marketing: false }),
			),
		);
		page.on("pageerror", (e) => issues.push(e.message));
		page.on("console", (m) => {
			if (/hydration|did not match/i.test(m.text())) issues.push(m.text());
		});
		const username = `test${randomUUID().slice(0, 8)}`;
		const email = `${username}@example.test`,
			password = "ForumTest-Strong4!";
		const register = await page.request.post("/api/auth/register", {
			data: {
				username,
				email,
				password,
				role,
				firstName: "Amira",
				lastName: "Kovač",
				locale: "en",
				termsAccepted: true,
				termsVersion: "1",
			},
		});
		assert.equal(register.status(), 201, await register.text());
		async function login() {
			await page.locator("#login-email").fill(email);
			await page.locator("#login-password").fill(password);
			await page.locator("form button[type=submit]").first().click();
		}
		return { page, login, username, email, password };
	}
	return { setup, issues };
}
