// Run after npm run build. Exercise the actual Start handler without opening a port.
import assert from "node:assert/strict";
import { test } from "node:test";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};
import server from "../dist/server/server.js";
import {
	campusesFor,
	directions,
	initialCampus,
} from "../src/data/campuses.ts";
import { universitiesData } from "../src/data/universities.ts";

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
	const [bs, en, invalid, remote] = await Promise.all([
		request("/programs/ius/fba/ekonomija"),
		request("/en/programs/unsa/efsa/ekonomija"),
		request("/programs/unknown/efsa/ekonomija"),
		request("/programs/unsa/ff/psihologija-iz-baze"),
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
	// Programs outside the local data load in the browser and stay out of search.
	assert.equal(remote.status, 200);
	assert.match(remote.html, /<meta name="robots" content="noindex"/);
	assert.ok(remote.html.includes("Učitavamo program…"));
	assert.doesNotMatch(bs.html, /noindex/);
});

test("program pages omit the category above the title and show ECTS first", async () => {
	for (const [prefix, category, unavailable] of [
		["", "Društvene nauke", "Podatak još nije dostupan"],
		["/en", "Social sciences", "Not yet available"],
	]) {
		const { html } = await request(`${prefix}/programs/ius/fba/ekonomija`);
		const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
		assert.ok(main);
		assert.ok(!main.includes(category));
		const labels = Array.from(
			main.matchAll(/<dt\b[^>]*>([^<]+)<\/dt>/g),
			(match) => match[1],
		);
		assert.equal(labels.length, 5);
		assert.equal(labels[0], "ECTS");
		assert.equal(main.match(/<dd\b[^>]*>([^<]+)<\/dd>/)?.[1], unavailable);
	}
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

test("concurrent university requests render one localized campus overview in reading order", async () => {
	await Promise.all(
		Object.entries({ bs, en }).flatMap(([locale, copy]) =>
			universitiesData.map(async (university) => {
				const prefix = locale === "en" ? "/en" : "";
				const { status, html } = await request(
					`${prefix}/universities/${university.slug}`,
				);
				assert.equal(status, 200);
				assert.ok(
					html.includes(
						`<title>${university.name[locale]} · KudaDalje.info</title>`,
					),
				);
				assert.doesNotMatch(
					html,
					/<iframe\b|<script[^>]+(?:maps\.googleapis|maps\.google\.|mapbox|openstreetmap)/i,
				);
				const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
				assert.ok(main);
				assert.equal(main.match(/<h1\b/g)?.length, 1);
				assert.equal(
					main.match(/<h1[^>]*>([^<]+)/)?.[1],
					university.fullName[locale],
				);
				assert.equal(main.match(/bg-campus-photo/g)?.length, 1);
				const overview = main.match(
					/<div[^>]*bg-campus-photo[\s\S]*?(?=<h2\b)/,
				)?.[0];
				assert.ok(overview);
				const sites = campusesFor(university.slug);
				const selected = initialCampus(sites);
				if (!sites.length) {
					assert.doesNotMatch(
						overview,
						/<(?:a|button|input|select|textarea|summary|script)\b|tabindex=|contenteditable=/i,
					);
				} else {
					assert.equal(overview.includes("<select"), sites.length > 1);
					assert.equal(overview.includes("<a "), !!selected);
					if (selected) {
						assert.ok(
							overview.includes(
								directions(selected.entrance).replaceAll("&", "&amp;"),
							),
						);
					} else {
						assert.doesNotMatch(overview, /<button/);
					}
				}
				assert.ok(overview.includes(`data-type="${university.type}"`));
				assert.equal(overview.match(/<dl\b/g)?.length, 1);
				assert.equal(
					overview.match(
						/<div[^>]*><dt[^>]*>[^<]+<\/dt><dd[^>]*>[^<]+<\/dd><\/div>/g,
					)?.length,
					2,
				);
				const rendered = Array.from(overview.matchAll(/>([^<]+)</g), (match) =>
					match[1].replaceAll("&amp;", "&"),
				);
				assert.deepEqual(rendered.slice(0, 7), [
					copy.campusPhoto,
					copy.institutionType[university.type],
					copy.location,
					university.location[locale],
					copy.accreditation,
					university.accreditation[locale],
					copy.campusMap.title,
				]);
				if (!sites.length)
					assert.deepEqual(rendered.slice(7), [copy.campusMap.unavailable]);
			}),
		),
	);
});

test("unknown universities keep the localized missing view without an overview", async () => {
	for (const [prefix, copy] of [
		["", bs],
		["/en", en],
	]) {
		const { status, html } = await request(`${prefix}/universities/unknown`);
		assert.equal(status, 200);
		const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
		assert.equal(main?.match(/<h1[^>]*>([^<]+)/)?.[1], copy.notFound.heading);
		assert.doesNotMatch(main, /bg-campus-photo|<dl\b/);
		assert.ok(!main.includes(copy.campusMap.title));
	}
});

test("faculty deep links select the correct panel and invalid IDs fall back to FENS", async () => {
	for (const prefix of ["", "/en"]) {
		for (const [query, selected] of [
			["?faculty=fba", "fba"],
			["?faculty=invalid", "fens"],
			["", "fens"],
		]) {
			const { html, status } = await request(
				`${prefix}/universities/ius${query}`,
			);
			assert.equal(status, 200);
			assert.ok(html.includes(`aria-labelledby="tab-${selected}"`));
			assert.equal(html.includes('id="program-ekonomija"'), selected === "fba");
		}
	}
});

test("the hero replaces the header search on both localized homepages only", async () => {
	for (const prefix of ["", "/en"]) {
		for (const path of ["", "/about", "/universities/ius"]) {
			const { html } = await request(prefix + path || "/");
			const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0];
			assert.ok(header);
			assert.equal(header.includes("sprite.svg#search"), path !== "");
			if (!path) {
				assert.equal(html.match(/type="search"/g)?.length, 1);
				assert.doesNotMatch(
					html,
					/<search>[\s\S]*?<button[^>]*aria-label="(Clear search|Obriši pretragu)"/,
				);
			}
		}
	}
});

test("program title has a single icon-only bookmark with a localized name before hydration", async () => {
	for (const [path, label] of [
		["/programs/ius/fba/ekonomija", "Sačuvaj program"],
		["/en/programs/ius/fba/ekonomija", "Save program"],
	]) {
		const { html } = await request(path);
		const main = html.match(/<main[\s\S]*?<\/main>/)?.[0];
		assert.ok(main);
		const button = main.match(
			/<\/h1>\s*<div[^>]*>\s*<button([^>]*)>([\s\S]*?)<\/button>/,
		);
		assert.ok(button);
		assert.ok(button[1].includes(`aria-label="${label} · `));
		assert.ok(button[1].includes("disabled"));
		assert.match(button[2], /sprite.svg#bookmark-outline/);
		assert.equal(button[2].replace(/<[^>]+>/g, "").trim(), "");
	}
});

test("popular cards link directly to six localized offerings across all four universities", async () => {
	for (const prefix of ["", "/en"]) {
		const { html } = await request(prefix || "/");
		const section = html.match(
			/<section[^>]*aria-labelledby="popular-heading"[\s\S]*?<\/section>/,
		)?.[0];
		assert.ok(section);
		const paths = Array.from(
			section.matchAll(/href="([^"]+)"/g),
			(match) => match[1],
		).filter((href) => !href.includes("sprite.svg"));
		assert.equal(paths.length, 6);
		assert.equal(new Set(paths).size, 6);
		const universities = new Set();
		for (const path of paths) {
			assert.ok(path.startsWith(`${prefix}/programs/`));
			const parts = path.slice(prefix.length).split("/");
			assert.equal(parts.length, 5);
			universities.add(parts[2]);
			const detail = await request(path);
			assert.equal(detail.status, 200);
			const heading = detail.html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
			assert.ok(heading && section.includes(heading));
		}
		assert.equal(universities.size, 4);
	}
});

test("university and faculty bookmarks are icon-only and keep their accessible labels", async () => {
	for (const prefix of ["", "/en"]) {
		const { html } = await request(`${prefix}/universities/ius`);
		for (const tag of ["h1", "h3"]) {
			const match = html.match(
				new RegExp(`</${tag}>\\s*<button([^>]*)>([\\s\\S]*?)</button>`),
			);
			assert.ok(match);
			assert.ok(
				match[1].includes(
					prefix ? 'aria-label="Save · ' : 'aria-label="Sačuvaj · ',
				),
			);
			assert.match(match[2], /sprite.svg#bookmark-outline/);
			assert.equal(match[2].replace(/<[^>]+>/g, "").trim(), "");
		}
	}
});

test("homepage wordmarks describe returning to the top only on the localized home route", async () => {
	for (const [prefix, label] of [
		["", "Povratak na vrh"],
		["/en", "Back to top"],
	]) {
		const home = await request(prefix || "/");
		const about = await request(`${prefix}/about`);
		const name = `aria-label="KudaDalje.info — ${label}"`;
		assert.equal(home.html.split(name).length - 1, 2);
		assert.ok(!about.html.includes(name));
	}
});

test("concurrent localized compare requests start with independent empty selectors", async () => {
	const pages = await Promise.all([
		request("/compare"),
		request("/en/compare"),
	]);
	for (const [index, title, prompt] of [
		[0, "Uporedi programe", "Odaberi univerzitet"],
		[1, "Compare programs", "Select a university"],
	]) {
		const { status, html } = pages[index];
		assert.equal(status, 200);
		assert.ok(html.includes(`<title>${title} · KudaDalje.info</title>`));
		const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
		assert.ok(main?.includes(prompt));
		assert.equal(main.match(/<fieldset\b/g)?.length, 2);
		assert.equal(main.match(/<select\b/g)?.length, 6);
		assert.equal(main.match(/<select\b[^>]* disabled=/g)?.length, 4);
		assert.doesNotMatch(main, /<table|role="tablist"|target="_blank"/);
	}
});

test("localized program, homepage, desktop, mobile and footer links lead to comparison", async () => {
	for (const [prefix, label] of [
		["", "Uporedi ovaj program"],
		["/en", "Compare this program"],
	]) {
		const { html } = await request(prefix || "/");
		const link = `href="${prefix}/compare"`;
		for (const tag of ["header", "main", "footer"]) {
			const section = html.match(
				new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`),
			)?.[0];
			assert.equal(section.split(link).length - 1, tag === "header" ? 2 : 1);
		}
		const detail = await request(`${prefix}/programs/ius/fba/ekonomija`);
		const main = detail.html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
		assert.ok(main?.includes(link) && main.includes(label));
	}
});

test("campus SSR shows only local actions for the configured site and locale", async (t) => {
	const { createServer } = await import("vite");
	const { createElement } = await import("react");
	const { renderToStaticMarkup } = await import("react-dom/server");
	const { east, west } = await import("./campusFixtures.mjs");
	const vite = await createServer({
		configFile: false,
		envDir: false,
		server: { middlewareMode: true, hmr: false, ws: false, watch: null },
		optimizeDeps: { noDiscovery: true },
	});
	t.after(() => vite.close());
	const { default: CampusMap } = await vite.ssrLoadModule(
		"/src/components/universities/CampusMap.tsx",
	);
	for (const configured of [true, false]) {
		const mapsConfig = configured
			? { enabled: true, browserKey: "test", mapId: "test" }
			: { enabled: false };
		for (const [locale, { campusMap: copy }] of Object.entries({ bs, en })) {
			function render(sites) {
				const html = renderToStaticMarkup(
					createElement(CampusMap, {
						sites,
						locale,
						copy,
						location: "",
						mapsConfig,
					}),
				);
				assert.doesNotMatch(
					html,
					/<iframe|<script|preconnect|maps\.googleapis/i,
				);
				return html;
			}
			assert.doesNotMatch(render([]), /<button|<select|<a\b|tabindex/);
			const multi = render([east, west]);
			assert.doesNotMatch(multi, /<select/);
			assert.ok(multi.includes(copy.locationsCount.replace("{count}", "2")));
			assert.ok(multi.includes("destination=12.5%2C-30.25"));
			assert.equal(multi.includes(copy.load), configured);
			assert.equal(multi.includes(copy.unavailable), !configured);
			const deduplicated = render([
				east,
				{
					...east,
					id: "east-duplicate",
					name: { bs: "Istok 2", en: "East 2" },
				},
			]);
			assert.doesNotMatch(deduplicated, /<select/);
			assert.ok(
				deduplicated.includes(
					copy.entrance.replace("{campus}", east.name[locale]),
				),
			);
			const single = render([east]);
			assert.doesNotMatch(single, /<select/);
			assert.ok(single.includes(east.address[locale]));
			assert.ok(single.includes("destination=12.5%2C-30.25"));
			assert.equal(single.includes(copy.load), configured);
			assert.equal(single.includes(copy.unavailable), !configured);
			assert.equal(single.includes(copy.notice), configured);
			assert.ok(
				render([east, { ...west, primary: true }]).includes(
					west.address[locale],
				),
			);
		}
	}
});
