import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import server from "../dist/server/server.js";

const documents = ["privacy", "terms"];
test("legal documents render complete localized articles and footer controls concurrently", async () => {
	await Promise.all(
		documents.flatMap((name) =>
			["bs", "en"].map(async (locale) => {
				const prefix = locale === "en" ? "/en" : "";
				const copy = JSON.parse(
					readFileSync(
						new URL(
							`../content/locale/${locale}/${name}.json`,
							import.meta.url,
						),
						"utf8",
					),
				);
				const response = await server.fetch(
					new Request(`http://localhost${prefix}/${name}`, {
						headers: { accept: "text/html" },
					}),
				);
				assert.equal(response.status, 200);
				const html = await response.text();
				assert.ok(html.includes(`<html lang="${locale}">`));
				assert.ok(
					html.includes(`<title>${copy.title} · KudaDalje.info</title>`),
				);
				assert.ok(
					html.includes(`name="description" content="${copy.description}"`),
				);
				const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
				assert.ok(main?.includes(copy.introduction));
				assert.equal(main.match(/<h1\b/g)?.length, 1);
				assert.match(main, /<time dateTime="\d{4}-\d{2}-\d{2}">/);
				const article = main.match(/<article\b[\s\S]*?<\/article>/)?.[0];
				assert.ok(article);
				assert.ok(
					article.includes(`href="https://policies.google.com/${name}"`),
				);
				if (name === "terms")
					assert.ok(
						article.includes('href="https://www.google.com/help/terms_maps/"'),
					);
				const ids = copy.sections.map((s) => s.id);
				assert.deepEqual(
					[...article.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]),
					ids,
				);
				const contents = main.match(/<nav\b[\s\S]*?<\/nav>/)?.[0];
				assert.ok(contents);
				for (const list of contents.matchAll(/<ol\b[\s\S]*?<\/ol>/g)) {
					assert.deepEqual(
						[...list[0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]),
						ids,
					);
				}
				for (const section of copy.sections) {
					assert.ok(contents.includes(`href="#${section.id}"`));
					for (const text of [
						section.heading,
						...section.paragraphs,
						...(section.items ?? []),
					]) {
						assert.ok(article.includes(text), text);
					}
				}
				assert.ok(article.includes('href="#top"'));
				assert.ok(article.includes('href="mailto:info@kudadalje.info"'));
				assert.ok(article.includes(`href="${prefix}/contact"`));
				const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
				assert.ok(footer);
				for (const path of ["privacy", "terms"])
					assert.ok(footer.includes(`href="${prefix}/${path}"`));
				assert.match(footer, /<button[^>]*aria-haspopup="dialog"/);
			}),
		),
	);
});
