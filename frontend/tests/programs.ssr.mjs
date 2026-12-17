// Run after npm run build. Exercise the actual Start handler without opening a port.
import assert from "node:assert/strict";
import { test } from "node:test";
import server from "../dist/server/server.js";

async function request(path) {
	const response = await server.fetch(
		new Request(new URL(path, "http://localhost"), {
			headers: { accept: "text/html" },
		}),
	);
	return {
		status: response.status,
		location: response.headers.get("location"),
		html: await response.text(),
	};
}

test("concurrent SSR keeps the language and university of each request", async () => {
	const [bs, en, invalid] = await Promise.all([
		request("/programs/ius/fba/ekonomija"),
		request("/en/programs/unsa/efsa/ekonomija"),
		request("/programs/ius/efsa/ekonomija"),
	]);
	assert.equal(bs.status, 200);
	assert.match(bs.html, /<title>Ekonomija · IUS · KudaDalje.info<\/title>/);
	assert.ok(
		bs.html.includes('href="/universities/ius?faculty=fba#program-ekonomija"'),
	);
	assert.ok(bs.html.includes("Sačuvaj program"));
	assert.equal(en.status, 200);
	assert.match(en.html, /<title>Economics · UNSA · KudaDalje.info<\/title>/);
	assert.ok(
		en.html.includes(
			'href="/en/universities/unsa?faculty=efsa#program-ekonomija"',
		),
	);
	assert.ok(en.html.includes("Save program"));
	assert.equal(invalid.status, 404);
	assert.ok(invalid.html.includes("Stranica nije pronađena"));
});

test("old program links redirect without losing the locale or guessing a university", async () => {
	for (const prefix of ["", "/en"]) {
		for (const [slug, target] of [
			["razvoj-softvera", "/programs/unsa/etf/razvoj-softvera"],
			["ekonomija", "/universities"],
			["engineering", "/programs"],
		]) {
			const result = await request(`${prefix}/programs/${slug}`);
			assert.equal(result.status, 307);
			assert.equal(result.location, prefix + target);
		}
	}
});
