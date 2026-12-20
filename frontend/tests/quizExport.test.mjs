import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import fontkit from "@pdf-lib/fontkit";
import { createServer } from "vite";
import bs from "../content/locale/bs/quiz.json" with { type: "json" };
import en from "../content/locale/en/quiz.json" with { type: "json" };

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = (name) => vite.ssrLoadModule(`/src/lib/quiz/${name}.ts`);
const { buildQuizResultSummary, shareText, studentName } =
	await load("resultSummary");
const { rankPrograms, getProfile } = await load("scoring");
const { quizPrograms } = await load("content");
const { wrap } = await load("export/layout");
const preferences = {
	subjects: [],
	language: "any",
	institutionType: "any",
	budget: 13000,
};
const zero = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

function shape(value) {
	if (typeof value === "string") {
		assert.ok(value.trim());
		return (value.match(/\{\w+\}/g) ?? []).sort();
	}
	if (typeof value === "number") return value;
	return Object.fromEntries(
		Object.entries(value).map(([key, item]) => [key, shape(item)]),
	);
}
test("quiz translations and placeholders match, including all sample programs", () => {
	assert.deepEqual(shape(bs), shape(en));
	for (const { slug } of quizPrograms)
		assert.ok(bs.programs[slug] && en.programs[slug]);
});
for (const t of [bs, en]) {
	function result(scores, prefs = {}) {
		return buildQuizResultSummary(
			t,
			scores,
			getProfile(scores),
			rankPrograms(quizPrograms, scores, { ...preferences, ...prefs }),
		);
	}
	test(`${t.title} keeps ranking, reasons and anonymous text in sync`, () => {
		const summary = result(
			{ ...zero, I: 100, R: 75 },
			{ subjects: ["math", "informatics"] },
		);
		assert.equal(
			summary.profile.title,
			`${t.types.I.name} + ${t.types.R.name}`,
		);
		assert.equal(summary.profile.flatMessage, undefined);
		assert.deepEqual(
			summary.scores.map((s) => s.type),
			["I", "R", "A", "S", "E", "C"],
		);
		assert.deepEqual(
			summary.programs.map((p) => p.percent),
			[99, 99, 96],
		);
		assert.ok(
			summary.programs[0].reason.includes(
				t.preferences.subjects.options.informatics,
			),
		);
		const text = shareText(summary);
		assert.equal(text.split("\n").length, 4);
		assert.ok(!text.includes(t.preferences.subjects.options.math));
		assert.ok(!text.includes("{"));
		assert.equal(result({ ...zero, S: 100 }).profile.descriptions.length, 1);
	});
	test(`${t.title} preserves flat profiles, zero scores, ties and preference misses`, () => {
		for (const value of [0, 50, 100]) {
			const tied = result(
				Object.fromEntries(Object.keys(zero).map((key) => [key, value])),
			);
			assert.equal(tied.profile.flatMessage, t.results.flat);
			assert.deepEqual(
				tied.scores.map((s) => s.type),
				Object.keys(zero),
			);
			if (!value) assert.ok(tied.programs.every((p) => p.percent === 0));
		}
		const filtered = result(
			{ ...zero, I: 100 },
			{ language: "en", budget: 0, institutionType: "public" },
		);
		assert.ok(filtered.programs.every((p) => p.filterWarning));
		assert.ok(
			filtered.programs.some((p) =>
				p.filterWarning.includes(t.results.filters.budget),
			),
		);
		assert.ok(
			filtered.programs.every(
				(p) => !shareText(filtered).includes(p.filterWarning),
			),
		);
	});
}
test("only students supply a PDF name", () => {
	assert.equal(studentName(null), undefined);
	for (const role of ["highSchool", "university", "alumni", "expert"]) {
		const name = studentName({
			role,
			firstName: "Ema",
			lastName: "Kovačević",
			username: "emak",
		});
		assert.equal(
			name,
			role === "highSchool" || role === "university"
				? "Ema Kovačević"
				: undefined,
		);
	}
});
test("all export fonts support Bosnian, and measured lines keep long names intact", () => {
	for (const face of [
		"Roboto-Regular",
		"Roboto-Bold",
		"CrimsonText-SemiBold",
	]) {
		const font = fontkit.create(
			readFileSync(
				new URL(`../src/assets/fonts/quiz-export/${face}.ttf`, import.meta.url),
			),
		);
		for (const char of "čćžšđČĆŽŠĐ")
			assert.ok(font.hasGlyphForCodePoint(char.codePointAt(0)));
	}
	assert.deepEqual(
		wrap("ŽŽŽ ŽŽŽŽŽŽ", 4, (line) => line.length),
		["ŽŽŽ", "ŽŽŽŽ", "ŽŽ"],
	);
});
