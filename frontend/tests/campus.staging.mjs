// Explicit opt-in only. One potentially billable map construction on the specified staging page.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};

const url = process.env.CAMPUS_STAGING_URL;
test("staging auto-loads Maps for the active site", {
	skip: !url,
}, async (t) => {
	const target = new URL(url);
	assert.equal(target.protocol, "https:");
	const match = target.pathname.match(/^\/(en\/)?universities\/([a-z]+)$/);
	assert.ok(match);
	const locale = match[1] ? "en" : "bs";
	const copy = (locale === "en" ? en : bs).campusMap;
	const { chromium } = createRequire(import.meta.url)("playwright");
	const browser = await chromium.launch({ channel: "chrome" });
	t.after(() => browser.close());
	const page = await browser.newPage();
	let scripts = 0;
	page.on("request", (request) => {
		const { hostname, pathname } = new URL(request.url());
		if (hostname === "maps.googleapis.com" && pathname === "/maps/api/js")
			scripts++;
	});
	await page.addInitScript(() =>
		localStorage.setItem(
			"kudadalje-cookie-preferences-v1",
			JSON.stringify({ analytics: false, marketing: false }),
		),
	);
	await page.goto(target.href);
	await page
		.getByText(copy.ready, { exact: true })
		.waitFor({ state: "attached", timeout: 12000 });
	assert.equal(scripts, 1);
});
