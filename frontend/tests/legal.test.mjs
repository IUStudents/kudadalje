import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function dictionary(language, name) {
	return JSON.parse(
		readFileSync(
			new URL(`../content/locale/${language}/${name}.json`, import.meta.url),
			"utf8",
		),
	);
}

function shape(value) {
	if (typeof value === "string") {
		assert.ok(value.trim());
		return (value.match(/\{\w+\}/g) ?? []).sort();
	}
	if (Array.isArray(value)) return value.map(shape);
	return Object.fromEntries(
		Object.entries(value).map(([key, item]) => [key, shape(item)]),
	);
}

const documents = {
	terms:
		"introduction purpose platform-use accounts conduct community content moderation education quiz intellectual-property external-services availability changes contact",
	privacy:
		"introduction information usage storage cookies quiz profiles content third-parties data-management minors changes contact",
};

test("shared legal labels match across languages", () => {
	assert.deepEqual(
		shape(dictionary("bs", "common").legal),
		shape(dictionary("en", "common").legal),
	);
});

for (const [name, ids] of Object.entries(documents)) {
	test(`${name} has complete translations and stable ordered anchors`, () => {
		const bs = dictionary("bs", name);
		const en = dictionary("en", name);
		assert.deepEqual(shape(bs), shape(en));
		for (const copy of [bs, en]) {
			assert.deepEqual(
				copy.sections.map((section) => section.id),
				ids.split(" "),
			);
			for (const section of copy.sections) {
				assert.ok(section.heading.trim());
				assert.ok(section.paragraphs.length);
			}
		}
	});
}
