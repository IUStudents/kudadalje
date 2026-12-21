import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { comparisonRows, changeSelection, resolveSelection, selectionOptions } =
	await vite.ssrLoadModule("/src/data/comparison.ts");
const { getTranslations } = await vite.ssrLoadModule("/src/lib/locale.ts");
const ius = { uni: "ius", faculty: "fba", program: "ekonomija" };
const unsa = { uni: "unsa", faculty: "efsa", program: "ekonomija" };

test("localized cascading selectors cover every offering and exclude only the exact opposite selection", () => {
	const paths = (locale) => {
		const result = [];
		const options = selectionOptions({}, ius, locale);
		assert.equal(options.faculty, undefined);
		assert.equal(options.program, undefined);
		for (const { value: uni } of options.uni) {
			for (const { value: faculty } of selectionOptions({ uni }, ius, locale)
				.faculty) {
				for (const { value: program, label, disabled } of selectionOptions(
					{ uni, faculty },
					ius,
					locale,
				).program) {
					const params = { uni, faculty, program };
					const resolved = resolveSelection(params, locale);
					assert.deepEqual(resolved.params, params);
					assert.equal(resolved.data.name, label);
					const path = [uni, faculty, program].join("/");
					assert.equal(disabled, path === "ius/fba/ekonomija");
					result.push(path);
				}
			}
		}
		assert.equal(new Set(result).size, 59);
		return result;
	};
	assert.deepEqual(paths("bs"), paths("en"));
});

test("parent changes clear descendants and incomplete or invalid preselection never resolves", () => {
	assert.deepEqual(changeSelection(ius, "uni", "unsa"), { uni: "unsa" });
	assert.deepEqual(changeSelection(ius, "faculty", "fass"), {
		uni: "ius",
		faculty: "fass",
	});
	assert.deepEqual(changeSelection(ius, "program", "menadzment"), {
		...ius,
		program: "menadzment",
	});
	for (const invalid of [
		null,
		undefined,
		{},
		{ uni: "ius", faculty: "fba" },
		{ ...ius, faculty: "efsa" },
		{ ...ius, program: "unknown" },
	]) {
		assert.equal(resolveSelection(invalid, "en"), undefined);
	}
});

test("overview uses institutional identity and facts only highlight two known unequal values", async () => {
	for (const locale of ["en", "bs"]) {
		const t = await getTranslations(locale, [
			"compare",
			"programDetail",
			"universityDetail",
		]);
		const a = resolveSelection(ius, locale).data;
		const b = resolveSelection(unsa, locale).data;
		const { overview, study } = comparisonRows(
			{
				...a,
				details: {
					ects: 180,
					tuition: " 800 ",
					duration: "3",
					language: "  NJEMAČKI ",
					entranceExam: "  ",
				},
			},
			{ ...b, details: { ects: 240, tuition: "900", language: "njemački" } },
			locale,
			t,
		);
		assert.deepEqual(
			overview.map((row) => row.different),
			[false, true, true, true],
		);
		assert.deepEqual(overview[3].values, [
			t.universityDetail.institutionType.private,
			t.universityDetail.institutionType.public,
		]);
		assert.deepEqual(
			study.map((row) => row.key),
			["ects", "tuition", "duration", "language", "entranceExam"],
		);
		assert.deepEqual(
			study.map((row) => row.different),
			[true, true, false, false, false],
		);
		assert.deepEqual(study[2].values, ["3", t.programDetail.unavailable]);
		assert.deepEqual(
			study[4].values,
			Array(2).fill(t.programDetail.unavailable),
		);
		const same = { ...a, details: { ects: 180 } };
		assert.equal(
			comparisonRows(same, same, locale, t).study[0].different,
			false,
		);
	}
});

test("comparison dictionaries and entry points have matching labels and placeholders", async () => {
	async function messages(locale) {
		const { compare, common, programDetail } = await getTranslations(locale, [
			"compare",
			"common",
			"programDetail",
		]);
		return Object.fromEntries(
			Object.entries({
				...compare,
				link: programDetail.compare,
				menu: common.mobileNavigation.destinations.compare,
			}).map(([key, value]) => {
				assert.ok(value.trim());
				return [key, value.match(/\{\w+\}/g)?.sort() ?? []];
			}),
		);
	}
	assert.deepEqual(await messages("bs"), await messages("en"));
});

test("comparison renders populated and pending lists independently on both layouts", async () => {
	const { default: Results } = await vite.ssrLoadModule(
		"/src/components/compare/ComparisonResults.tsx",
	);
	for (const locale of ["bs", "en"]) {
		const t = await getTranslations(locale, [
			"compare",
			"programDetail",
			"universityDetail",
		]);
		const programs = [
			{
				...resolveSelection(ius, locale).data,
				details: { pros: ["A", "B"], cons: [] },
			},
			{ ...resolveSelection(unsa, locale).data, details: { cons: ["C"] } },
		];
		for (const desktop of [true, false]) {
			const html = renderToStaticMarkup(
				createElement(Results, {
					programs,
					locale,
					t,
					desktop,
					category: "prosAndCons",
					setCategory: () => {},
				}),
			);
			assert.equal(html.split(t.programDetail.pending).length - 1, 2);
			assert.match(html, /<li>A<\/li><li>B<\/li>/);
			assert.match(html, /<li>C<\/li>/);
			assert.equal(html.includes('role="tablist"'), !desktop);
			assert.equal(html.includes('scope="col"'), desktop);
			assert.equal(html.includes('scope="row"'), desktop);
		}
	}
});
