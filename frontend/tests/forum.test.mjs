import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { createQuestion } = await vite.ssrLoadModule(
	"/src/lib/forum/questions.ts",
);
const { resolveForumIntent } = await vite.ssrLoadModule(
	"/src/lib/forum/intent.ts",
);
const { restoreDemo, demoKey } = await vite.ssrLoadModule(
	"/src/lib/demoAccounts.ts",
);
const { discussions, getActivity, questionText } = await vite.ssrLoadModule(
	"/src/lib/activity.ts",
);
const input = {
	universitySlug: "ius",
	title: " Da li je teško? 🎓 ",
	content: "  Prvi red\n\nDrugi red <i>tekst</i>  ",
};

test("signed-in roles can ask title-only or detailed questions within the limits", () => {
	const { accounts } = restoreDemo();
	for (const account of accounts) {
		const q = createQuestion(account, input);
		assert.equal(q.title, input.title.trim());
		assert.equal(q.content, input.content.trim());
		for (const content of [undefined, "", "  \n "])
			assert.equal(
				"content" in createQuestion(account, { ...input, content }),
				false,
			);
		assert.notEqual(q.id, createQuestion(account, input).id);
		assert.match(q.id, /^question-/);
	}
	const owner = accounts[0];
	const max = { ...input, title: "č".repeat(150), content: "ć".repeat(3000) };
	assert.equal(createQuestion(owner, max).content, max.content);
	for (const fields of [
		{ title: "" },
		{ title: "   " },
		{ title: `${max.title}?` },
		{ content: `${max.content}!` },
		{ universitySlug: "other" },
	])
		assert.throws(() => createQuestion(owner, { ...input, ...fields }));
	assert.throws(() => createQuestion(undefined, input));
	assert.throws(() => createQuestion({ ...owner, inactive: true }, input));
});

test("restore migrates old accounts, removes corrupt entries and deduplicates across accounts", (t) => {
	const { accounts } = restoreDemo();
	const [first, second, third] = accounts;
	const q = createQuestion(first, input);
	first.profile.firstName = "Edited";
	first.questions = [
		null,
		{},
		{ ...q, id: "forum" },
		{ ...q, createdAt: "bad" },
		{ ...q, title: [] },
		{ ...q, universitySlug: "bad" },
		q,
		q,
	];
	second.questions = [q];
	delete third.questions;
	Object.defineProperty(globalThis, "sessionStorage", {
		configurable: true,
		value: {
			getItem: (key) => (key === demoKey ? JSON.stringify(accounts) : null),
		},
	});
	t.after(() => Reflect.deleteProperty(globalThis, "sessionStorage"));
	const restored = restoreDemo().accounts;
	assert.deepEqual(restored[0], { ...first, questions: [q] });
	assert.deepEqual(restored[1], { ...second, questions: [] });
	assert.deepEqual(restored[2], { ...third, questions: [] });
});

test("shared activity preserves ownership, identities, language, thread order and sample replies", () => {
	const { accounts } = restoreDemo();
	const [owner, other] = accounts;
	const initial = structuredClone(discussions(accounts));
	const q = createQuestion(owner, input);
	const newer = {
		...createQuestion(other, { ...input, universitySlug: "ibu" }),
		createdAt: new Date(Date.parse(q.createdAt) + 1000).toISOString(),
	};
	owner.questions = [q];
	other.questions = [newer];
	owner.profile = { ...owner.profile, firstName: "Restricted" };
	owner.visibility = "members";
	const [first, second, ...samples] = discussions(accounts);
	assert.deepEqual(samples, initial);
	assert.equal(first.id, newer.id);
	assert.equal(second.id, q.id);
	assert.equal(second.uni, "ius");
	assert.doesNotMatch(second.author, /Restricted/);
	assert.equal(second.username, owner.profile.username);
	assert.deepEqual(second.replies, []);
	for (const locale of ["bs", "en"]) {
		assert.deepEqual(questionText(second, locale), {
			title: q.title,
			content: q.content,
		});
		assert.equal(
			questionText(samples[0], locale).title,
			samples[0].title[locale],
		);
	}
	const own = getActivity(owner.profile.username, accounts);
	assert.equal(own.posts.filter((post) => post.id === q.id).length, 1);
	assert.ok(!own.posts.some((post) => post.id === newer.id));
	assert.ok(!discussions(accounts.slice(1)).some((post) => post.id === q.id));
	assert.deepEqual(discussions(restoreDemo().accounts), initial);
});

test("forum return uses only known catalog destinations and valid faculties", () => {
	assert.equal(
		resolveForumIntent({ uni: "https://example.org" }, "en"),
		undefined,
	);
	assert.deepEqual(resolveForumIntent({ uni: "ius", faculty: "fba" }, "en"), {
		to: "/{-$locale}/universities/$uni",
		params: { uni: "ius", locale: "en" },
		search: { faculty: "fba" },
		hash: "forum",
	});
	const bsLink = resolveForumIntent({ uni: "ius", faculty: "other" }, "bs");
	assert.equal(bsLink.params.locale, undefined);
	assert.equal(bsLink.search.faculty, undefined);
});

test("forum translations match in both languages", () => {
	function shape(copy) {
		if (typeof copy === "string") {
			assert.ok(copy.trim());
			return (copy.match(/\{\w+\}/g) ?? []).sort();
		}
		return Object.fromEntries(
			Object.entries(copy).map(([key, value]) => [key, shape(value)]),
		);
	}
	assert.deepEqual(shape(bs.forum), shape(en.forum));
});
