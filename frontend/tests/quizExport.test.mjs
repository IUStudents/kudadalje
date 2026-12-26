import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import fontkit from "@pdf-lib/fontkit";
import { createServer } from "vite";
import bsProfile from "../content/locale/bs/profile.json" with { type: "json" };
import bs from "../content/locale/bs/quiz.json" with { type: "json" };
import enProfile from "../content/locale/en/profile.json" with { type: "json" };
import en from "../content/locale/en/quiz.json" with { type: "json" };
import { occupations } from "./quizFixtures.mjs";

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = (name) => vite.ssrLoadModule(`/src/lib/quiz/${name}.ts`);
const { authStudentName, buildQuizResultSummary, shareText, studentName } =
	await load("resultSummary");
const { getProfile } = await load("scoring");
const { wrap } = await load("export/layout");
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
test("quiz and profile translations and placeholders match", () => {
	assert.deepEqual(shape(bs), shape(en));
	assert.deepEqual(shape(bsProfile), shape(enProfile));
});
for (const [locale, t] of Object.entries({ bs, en })) {
	const result = (scores, matches = occupations) =>
		buildQuizResultSummary(t, scores, getProfile(scores), matches, locale);

	test(`${t.title} keeps ranking, reasons and anonymous text in sync`, () => {
		const summary = result({ ...zero, I: 100, R: 75 });
		assert.equal(
			summary.profile.title,
			`${t.types.I.name} + ${t.types.R.name}`,
		);
		assert.equal(summary.profile.code, "IR");
		assert.equal(summary.profile.flatMessage, undefined);
		assert.deepEqual(
			summary.scores.map((s) => s.type),
			["I", "R", "A", "S", "E", "C"],
		);
		assert.deepEqual(
			summary.occupations.map((o) => o.percent),
			[99, 95, 90],
		);
		assert.ok(
			summary.occupations[0].reason.includes(
				t.preferences.subjects.options.informatics,
			),
		);
		const text = shareText(summary);
		assert.equal(text.split("\n").length, 4);
		assert.ok(text.includes("Računarstvo i informatika (UNSA)"));
		assert.ok(!text.includes(t.preferences.subjects.options.informatics));
		assert.ok(!text.includes("{"));
		assert.equal(result({ ...zero, S: 100 }).profile.descriptions.length, 1);
	});
	test(`${t.title} describes tuition, language and missed preferences`, () => {
		const { programs } = result({ ...zero, I: 100 }).occupations[0];
		const { tuition, languages, filters } = t.results;
		const amount = (value) =>
			locale === "bs" ? value.replace(",", ".") : value;
		assert.deepEqual(
			programs.map((p) => p.facts),
			[
				`${languages.bs} · ${tuition.budgetPlaces}`,
				`${languages.bs} · ${tuition.both.replace("{amount}", amount("2,400"))}`,
				`${languages.bs} · ${tuition.unknown}`,
				`${languages.en} · ${tuition.yearly.replace("{amount}", amount("16,136"))}`,
			],
		);
		assert.equal(programs[0].filterWarning, undefined);
		for (const miss of Object.values(filters))
			assert.ok(programs[3].filterWarning.includes(miss));
	});
	test(`${t.title} preserves flat profiles, zero scores and ties`, () => {
		for (const value of [0, 50, 100]) {
			const tied = result(
				Object.fromEntries(Object.keys(zero).map((key) => [key, value])),
				value ? occupations : [],
			);
			assert.equal(tied.profile.flatMessage, t.results.flat);
			assert.equal(tied.profile.code, value ? "RIA" : "");
			assert.deepEqual(
				tied.scores.map((s) => s.type),
				Object.keys(zero),
			);
			if (!value) assert.equal(shareText(tied), tied.profile.title);
		}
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
	assert.equal(authStudentName(null), undefined);
	for (const role of [
		"user",
		"student",
		"alumni",
		"eif",
		"moderator",
		"admin",
	]) {
		const name = authStudentName({
			id: "50000000-0000-4000-8000-000000000001",
			role,
			firstName: "Ema",
			lastName: "Kovačević",
			username: "emak",
			email: "ema@example.test",
			locale: "bs",
			avatarUrl: null,
		});
		assert.equal(
			name,
			role === "user" || role === "student" ? "Ema Kovačević" : undefined,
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
