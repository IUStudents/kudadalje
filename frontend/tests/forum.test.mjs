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
const {
	createQuestion,
	editQuestion,
	removeQuestion,
	ownedQuestion,
	restoreQuestions,
} = await vite.ssrLoadModule("/src/lib/forum/questions.ts");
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

test("only active authors can manage stored submissions, never examples or deleted IDs", () => {
	const { accounts } = restoreDemo();
	for (const owner of accounts) {
		const q = createQuestion(owner, input);
		const other = accounts.find((a) => a !== owner);
		const second = createQuestion(owner, input);
		owner.questions = [q, second];
		const thread = discussions(accounts).find((t) => t.id === q.id);
		assert.equal(ownedQuestion(owner, thread), q);
		for (const target of [
			{ ...thread, username: other.profile.username },
			{ ...thread, uni: "ibu" },
			{ ...thread, title: { en: q.title, bs: q.title } },
			...discussions(accounts).filter((t) => typeof t.title !== "string"),
		])
			assert.equal(ownedQuestion(owner, target), undefined);
		const before = structuredClone(accounts);
		for (const account of [undefined, other, { ...owner, inactive: true }]) {
			assert.equal(ownedQuestion(account, thread), undefined);
			assert.throws(() => editQuestion(account, q));
			assert.throws(() => removeQuestion(account, q.id));
		}
		const remaining = removeQuestion(owner, q.id);
		assert.deepEqual(remaining, [second]);
		assert.deepEqual(accounts, before);
		owner.questions = remaining;
		for (const id of [q.id, "missing", "thread-1"]) {
			assert.throws(() => editQuestion(owner, { ...input, id }));
			assert.throws(() => removeQuestion(owner, id));
		}
		assert.deepEqual(owner.questions, [second]);
	}
});

test("edits normalize only editable fields, retain chronology, and survive activity and storage round trips", () => {
	const { accounts } = restoreDemo();
	const [owner] = accounts;
	const original = {
		...createQuestion(owner, input),
		createdAt: "2026-01-02T00:00:00.000Z",
	};
	const newer = createQuestion(owner, input);
	owner.questions = [newer, original];
	const id = original.id;
	assert.equal(editQuestion(owner, { id, ...input }), original);
	const max = { id, title: "Ž".repeat(150), content: "ć".repeat(3000) };
	for (const fields of [
		{ title: "  " },
		{ title: `${max.title}?` },
		{ content: `${max.content}!` },
	])
		assert.throws(() => editQuestion(owner, { ...max, ...fields }));
	const changed = editQuestion(owner, {
		...max,
		universitySlug: "ibu",
		createdAt: "bad",
		username: "other",
	});
	assert.deepEqual(changed, {
		...original,
		...max,
		updatedAt: changed.updatedAt,
	});
	assert.equal(new Date(changed.updatedAt).toISOString(), changed.updatedAt);
	owner.questions = [newer, changed];
	assert.equal(editQuestion(owner, max), changed);
	const own = getActivity(owner.profile.username, accounts).posts.filter(
		(t) => typeof t.title === "string",
	);
	assert.deepEqual(
		own.slice(0, 2).map((t) => t.id),
		[newer.id, id],
	);
	assert.equal(own[1].updatedAt, changed.updatedAt);
	assert.equal(own[1].date, original.createdAt);
	const cleared = editQuestion(owner, {
		id,
		title: "  Šta dalje? ",
		content: "  ",
	});
	assert.equal("content" in cleared, false);
	assert.equal(cleared.title, "Šta dalje?");
	owner.questions = [cleared];
	assert.equal(editQuestion(owner, { id, ...input }).content, original.content);
	assert.deepEqual(restoreQuestions([changed], new Set()), [changed]);
	for (const updatedAt of [
		null,
		123,
		"bad",
		"2025-02-01T00:00:00.000Z",
		"2026-02-30T00:00:00.000Z",
	])
		assert.deepEqual(
			restoreQuestions([{ ...original, updatedAt }], new Set()),
			[original],
		);
});
