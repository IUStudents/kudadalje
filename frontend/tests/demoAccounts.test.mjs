import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { createServer } from "vite";

// Load the same TypeScript and JSON modules as the app, without a listener.
const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { restoreDemo, enterDemo, canSeeProfile, demoKey, viewerKey, day } =
	await vite.ssrLoadModule("/src/lib/demoAccounts.ts");
const { getActivity, resolveBookmark } = await vite.ssrLoadModule(
	"/src/lib/activity.ts",
);
const { initialState, isQuizState } = await vite.ssrLoadModule(
	"/src/lib/quiz/state.ts",
);
const { quizQuestions } = await vite.ssrLoadModule("/src/lib/quiz/content.ts");

const stored = new Map();
beforeEach(() => {
	stored.clear();
	Object.defineProperty(globalThis, "sessionStorage", {
		configurable: true,
		value: { getItem: (key) => stored.get(key) ?? null },
	});
});

test("profile visibility separates owners, members and guests", () => {
	const [owner, other] = restoreDemo().accounts;
	assert.equal(canSeeProfile(owner, null), true);
	owner.visibility = "members";
	assert.equal(canSeeProfile(owner, null), false);
	assert.equal(canSeeProfile(owner, other.profile), true);
	assert.equal(canSeeProfile(owner, owner.profile), true);
	owner.inactive = true;
	assert.equal(canSeeProfile(owner, owner.profile), false);
});

test("old private profiles become members only without losing saved edits", () => {
	const { accounts } = restoreDemo();
	accounts[0].visibility = "private";
	accounts[0].profile.firstName = "Edited";
	stored.set(demoKey, JSON.stringify(accounts));
	const [owner, member] = restoreDemo().accounts;
	assert.equal(owner.profile.firstName, "Edited");
	assert.equal(owner.visibility, "members");
	assert.equal(canSeeProfile(owner, null), false);
	assert.equal(canSeeProfile(owner, member.profile), true);
	assert.deepEqual(member, accounts[1]);
});

test("logging in preserves other roles and only keeps 30 days of history", () => {
	const state = restoreDemo();
	const [owner, other] = state.accounts;
	const time = Date.now();
	owner.history.push({ device: "desktop", time: time - day * 31 });
	const next = enterDemo(state, owner.profile.username, time);
	assert.equal(next.accounts[1], other);
	assert.equal(next.accounts[0].history[0].time, time);
	assert(next.accounts[0].history.every((h) => h.time > time - day * 30));
	stored.set(demoKey, JSON.stringify(next.accounts));
	stored.set(viewerKey, next.active);
	assert.deepEqual(restoreDemo(), next);
});

test("a deleted account cannot be restored by a stale active username", () => {
	const [deleted, ...accounts] = restoreDemo().accounts;
	stored.set(demoKey, JSON.stringify(accounts));
	stored.set(viewerKey, deleted.profile.username);
	const state = restoreDemo();
	assert.equal(state.active, null);
	assert.equal(state.accounts.length, 3);
	assert.deepEqual(getActivity(deleted.profile.username, state.accounts), {
		posts: [],
		replies: [],
	});
});

test("invalid saved data and unavailable storage recover without throwing", () => {
	const { accounts } = restoreDemo();
	accounts[0].timeZone = "Invalid/Zone";
	stored.set(demoKey, JSON.stringify(accounts));
	assert.equal(restoreDemo().accounts[0].timeZone, "Europe/Sarajevo");
	stored.set(demoKey, "{broken");
	assert.equal(restoreDemo().accounts.length, 4);
	Object.defineProperty(globalThis, "sessionStorage", {
		configurable: true,
		get() {
			throw new Error("Blocked");
		},
	});
	assert.equal(restoreDemo().active, null);
});

test("a completed quiz survives a retake independently of the guest and current attempt", () => {
	const { accounts } = restoreDemo();
	const student = accounts.find((a) => a.profile.role === "highSchool");
	const quiz = { ...initialState, step: { kind: "results" } };
	assert.equal(isQuizState(quiz), false);
	quiz.answers = Object.fromEntries(quizQuestions.map((q) => [q.id, 4]));
	student.latest = { time: Date.now(), quiz };
	student.quiz = { ...initialState, step: { kind: "question", index: 0 } };
	stored.set(demoKey, JSON.stringify(accounts));
	const restored = restoreDemo();
	const saved = restored.accounts.find((a) => a.profile.role === "highSchool");
	assert.deepEqual(saved.latest, student.latest);
	assert.deepEqual(saved.quiz, student.quiz);
	assert.deepEqual(restored.guestQuiz, initialState);
});

test("sample bookmarks resolve to real university, faculty and program records", () => {
	const keys = new Set(restoreDemo().accounts.flatMap((a) => a.bookmarks));
	const kinds = Array.from(keys, (key) => resolveBookmark(key)?.kind);
	assert.deepEqual(kinds.sort(), ["faculty", "program", "university"]);
	assert.equal(resolveBookmark("ius/fens/missing"), undefined);
});

test("bookmark login adds once to the selected account and preserves existing saves", () => {
	const state = restoreDemo();
	const student = state.accounts.find((a) => a.profile.role === "university");
	const key = "ius/fba/ekonomija";
	const user = student.profile.username;
	const first = enterDemo(state, user, Date.now(), key);
	const again = enterDemo(first, user, Date.now(), key);
	for (const original of state.accounts) {
		const current = again.accounts.find(
			(a) => a.profile.username === original.profile.username,
		);
		if (original === student) assert.deepEqual(current.bookmarks, [key]);
		else assert.equal(current, original);
	}
	assert.deepEqual(student.bookmarks, []);
	const existing = state.accounts.find((a) => a.bookmarks.includes("ius"));
	const loggedIn = enterDemo(
		state,
		existing.profile.username,
		Date.now(),
		"ius",
	);
	assert.deepEqual(
		loggedIn.accounts.find(
			(a) => a.profile.username === existing.profile.username,
		).bookmarks,
		existing.bookmarks,
	);
});
