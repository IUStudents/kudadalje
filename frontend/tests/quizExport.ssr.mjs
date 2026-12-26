import assert from "node:assert/strict";
import { test } from "node:test";
import server from "../dist/server/server.js";

test("quiz, shared result and dashboard SSR omit private results and export assets", async () => {
	for (const locale of ["bs", "en"]) {
		for (const route of ["quiz", "quiz/results/sample-id", "dashboard"]) {
			const path = `${locale === "bs" ? "" : "/en"}/${route}`;
			const response = await server.fetch(
				new Request(`http://localhost${path}`, {
					headers: { accept: "text/html" },
				}),
			);
			assert.equal(response.status, 200);
			const html = await response.text();
			assert.ok(html.includes(`<html lang="${locale}">`));
			if (route.startsWith("quiz/results/")) {
				assert.ok(html.includes('content="noindex"'));
			}
			assert.doesNotMatch(
				html,
				/Kovačević|\.ttf\b|\/assets\/(?:pdf|png)-[\w-]+\.js/,
			);
		}
	}
});
