import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const { universitiesData } = await vite.ssrLoadModule(
	"/src/data/universities.ts",
);
const { resolveProgram, findProgramMatches } = await vite.ssrLoadModule(
	"/src/data/programs.ts",
);
const { resolveBookmark } = await vite.ssrLoadModule("/src/lib/activity.ts");
const { programLink } = await vite.ssrLoadModule("/src/data/navigation.ts");
const { getTranslations } = await vite.ssrLoadModule("/src/lib/locale.ts");

test("each offering and its saved key resolve to the same localized page", async () => {
	for (const locale of ["bs", "en"]) {
		const { programDetail } = await getTranslations(locale, ["programDetail"]);
		const paths = new Set();
		for (const university of universitiesData) {
			for (const faculty of university.faculties) {
				for (const program of faculty.programs) {
					const params = {
						uni: university.slug,
						faculty: faculty.id,
						program: program.slug,
					};
					const detail = resolveProgram(params, locale);
					assert.equal(detail.name, program.name[locale]);
					assert.equal(detail.university, university.fullName[locale]);
					assert.equal(detail.faculty, faculty.name[locale]);
					assert.equal(detail.details.ects, program.ects);
					assert.ok(programDetail.fields[detail.field]);
					const key = [university.slug, faculty.id, program.id].join("/");
					assert.equal(detail.bookmarkKey, key);
					const saved = resolveBookmark(key, locale);
					assert.equal(saved.name, detail.name);
					const link = programLink(
						locale,
						saved.uni,
						saved.faculty,
						saved.programSlug,
					);
					assert.deepEqual(link.params, {
						...params,
						locale: locale === "en" ? "en" : undefined,
					});
					const path = [params.uni, params.faculty, params.program].join("/");
					assert.ok(!paths.has(path), path);
					paths.add(path);
				}
			}
		}
		assert.equal(paths.size, 59);
	}
});

test("legacy slugs distinguish unique, ambiguous and unknown programs", () => {
	assert.deepEqual(findProgramMatches("razvoj-softvera"), [
		{ uni: "unsa", faculty: "etf", program: "razvoj-softvera" },
	]);
	const economics = findProgramMatches("ekonomija");
	assert.deepEqual(
		economics.map((params) => resolveProgram(params, "en").bookmarkKey).sort(),
		["ius/fba/ekonomija", "ssst/ekonomija/ekonomija", "unsa/efsa/ekonomija"],
	);
	assert.deepEqual(findProgramMatches("missing"), []);
});

test("rejects unknown and mismatched university, faculty and program combinations", () => {
	for (const [uni, faculty, program] of [
		["missing", "fba", "ekonomija"],
		["ius", "efsa", "ekonomija"],
		["ius", "fens", "ekonomija"],
		["ius", "fba", "missing"],
	]) {
		assert.equal(resolveProgram({ uni, faculty, program }, "bs"), undefined);
	}
});

test("both languages expose the same program detail labels", async () => {
	const keys = (obj) =>
		Object.entries(obj)
			.flatMap(([key, value]) =>
				typeof value === "string"
					? [key]
					: keys(value).map((child) => `${key}.${child}`),
			)
			.sort();
	const bs = await getTranslations("bs", ["programDetail"]);
	const en = await getTranslations("en", ["programDetail"]);
	assert.deepEqual(keys(bs), keys(en));
	assert.equal(bs.programDetail.bookmark.add, "Sačuvaj program");
	assert.equal(en.programDetail.bookmark.add, "Save program");
});

test("bookmark login preserves the originating view and selects only valid catalog destinations", async () => {
	const { resolveBookmarkIntent } = await vite.ssrLoadModule(
		"/src/lib/bookmarkIntent.ts",
	);
	for (const locale of ["bs", "en"]) {
		const key = "ius/fba/ekonomija";
		const card = resolveBookmarkIntent({ key, origin: "university" }, locale);
		assert.deepEqual(card.destination, {
			to: "/{-$locale}/universities/$uni",
			params: { locale: locale === "en" ? "en" : undefined, uni: "ius" },
			search: { faculty: "fba" },
			hash: "program-ekonomija",
		});
		assert.deepEqual(
			resolveBookmarkIntent({ key, origin: "program" }, locale).destination,
			programLink(locale, "ius", "fba", "ekonomija"),
		);
		assert.equal(
			resolveBookmarkIntent({ key: "ius/fba", origin: "university" }, locale)
				.destination.hash,
			"faculty",
		);
		assert.equal(
			resolveBookmarkIntent(
				{ key: "ius", origin: "university", faculty: "law" },
				locale,
			).destination.search.faculty,
			"law",
		);
		for (const invalid of [
			undefined,
			null,
			{ key: "ius", origin: "program" },
			{ key, origin: "other" },
			...[
				"ius/",
				"ius//ekonomija",
				`${key}/other`,
				"ius/law/ekonomija",
				"https://example.org",
			].map((key) => ({ key, origin: "university" })),
		]) {
			assert.equal(resolveBookmarkIntent(invalid, locale), undefined);
		}
	}
});

test("bookmark and clear labels have matching Bosnian and English keys and placeholders", async () => {
	const messages = async (locale) => {
		const { common, auth } = await getTranslations(locale, ["common", "auth"]);
		return Object.fromEntries(
			Object.entries({
				...common.bookmark,
				clear: common.clearSearch,
				login: auth.login.saveBookmark,
			}).map(([key, value]) => {
				assert.ok(value.trim());
				return [key, value.match(/\{\w+\}/g)?.sort() ?? []];
			}),
		);
	};
	assert.deepEqual(await messages("bs"), await messages("en"));
});

test("campus map labels have the same keys and nonempty text in both languages", async () => {
	for (const locale of ["bs", "en"]) {
		const { universityDetail } = await getTranslations(locale, [
			"universityDetail",
		]);
		const { campusMap } = universityDetail;
		assert.deepEqual(
			Object.keys(campusMap).sort(),
			[
				"title",
				"unavailable",
				"site",
				"choose",
				"notice",
				"load",
				"loading",
				"ready",
				"error",
				"retry",
				"entrance",
				"locationsCount",
				"openInMaps",
				"clickHint",
				"directions",
				"newTab",
			].sort(),
		);
		for (const [key, label] of Object.entries(campusMap)) {
			assert.deepEqual(
				label.match(/\{\w+\}/g) ?? [],
				key === "entrance"
					? ["{campus}"]
					: key === "locationsCount"
						? ["{count}"]
						: [],
			);
			assert.ok(label.trim(), locale);
		}
	}
});
