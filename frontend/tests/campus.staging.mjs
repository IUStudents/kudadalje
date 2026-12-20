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
import { campusesFor, directions } from "../src/data/campuses.ts";

const url = process.env.CAMPUS_STAGING_URL;
test("staging loads Maps only for the reviewed entrance after activation", {
	skip: !url,
}, async (t) => {
	const target = new URL(url);
	assert.equal(target.protocol, "https:");
	const match = target.pathname.match(/^\/(en\/)?universities\/([a-z]+)$/);
	assert.ok(match);
	const locale = match[1] ? "en" : "bs";
	const copy = (locale === "en" ? en : bs).campusMap;
	const sites = campusesFor(match[2]);
	const site = sites.find((item) => item.id === process.env.CAMPUS_STAGING_ID);
	assert.ok(
		site,
		"Specify a campus ID with an approved entrance in this checkout",
	);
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
	if (sites.length > 1)
		await page
			.getByRole("combobox", { name: copy.site, exact: true })
			.selectOption(site.id);
	const link = page.getByRole("link", { name: copy.directions });
	assert.equal(await link.getAttribute("href"), directions(site.entrance));
	const load = page.getByRole("button", { name: copy.load, exact: true });
	await load.waitFor();
	assert.equal(scripts, 0);
	await load.click();
	await page
		.getByText(copy.ready, { exact: true })
		.waitFor({ state: "attached", timeout: 12000 });
	assert.equal(scripts, 1);
	assert.equal(await link.getAttribute("href"), directions(site.entrance));
});
