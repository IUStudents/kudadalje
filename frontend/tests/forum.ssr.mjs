import assert from "node:assert/strict";
import { test } from "node:test";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};
import server from "../dist/server/server.js";

test("concurrent university requests render localized login links without personal forum state", async () => {
	await Promise.all(
		[
			["", bs],
			["/en", en],
		].map(async ([prefix, copy]) => {
			const response = await server.fetch(
				new Request(`http://localhost${prefix}/universities/ius?faculty=fba`, {
					headers: { accept: "text/html" },
				}),
			);
			assert.equal(response.status, 200);
			const html = await response.text();
			const section = html.match(/<section id="forum"[\s\S]*?<\/section>/)?.[0];
			assert.ok(section?.includes(copy.forum.signIn));
			const expectedRedirect = encodeURIComponent(
				`${prefix}/universities/ius?faculty=fba#forum`,
			);
			assert.ok(
				section.includes(`href="${prefix}/login?redirect=${expectedRedirect}"`),
			);
			assert.doesNotMatch(section, /<form|<article|question-title/);
		}),
	);
});
