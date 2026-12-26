import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import { createServer } from "vite";

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const { buildLoginRedirect, sanitizeRedirect, validateLoginSearch } =
	await vite.ssrLoadModule("/src/lib/authRedirect.ts");
const readText = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("sanitizeRedirect accepts safe internal URLs and rejects open redirects or auth loops", () => {
	assert.equal(
		sanitizeRedirect("/universities/ius?faculty=fens#program-123"),
		"/universities/ius?faculty=fens#program-123",
	);
	assert.equal(
		sanitizeRedirect("/en/programs/ius/fens/computer-science"),
		"/en/programs/ius/fens/computer-science",
	);
	assert.equal(sanitizeRedirect("/"), "/");

	for (const bad of [
		undefined,
		null,
		"",
		"   ",
		123,
		"https://evil.example/dashboard",
		"http://evil.example",
		"//evil.example/path",
		"/\\evil.example",
		"/%2f%2fevil.example",
		"/%5cevil.example",
		"javascript:alert(1)",
		"/universities/ius\nSet-Cookie: a=1",
		"/login",
		"/login/",
		"/login?redirect=/dashboard",
		"/en/login",
		"/en/login/",
		"/signup",
		"/en/signup",
		"/signup/verification",
		"/en/signup/verification",
		"/settings/account/verify-email",
		"/en/settings/account/verify-email",
		`/${"a".repeat(2049)}`,
	]) {
		assert.equal(sanitizeRedirect(bad), undefined, `expected reject: ${bad}`);
	}
});

test("buildLoginRedirect preserves location and applies search/hash overrides", () => {
	assert.equal(
		buildLoginRedirect({
			pathname: "/universities/ius",
			searchStr: "?faculty=fens",
			hash: "",
		}),
		"/universities/ius?faculty=fens",
	);
	assert.equal(
		buildLoginRedirect(
			{
				pathname: "/universities/ius",
				searchStr: "?faculty=fens&old=1",
				hash: "top",
			},
			{
				search: { faculty: "fba", question: "q-1", old: undefined },
				hash: "reply-r-2",
			},
		),
		"/universities/ius?faculty=fba&question=q-1#reply-r-2",
	);
	assert.equal(
		buildLoginRedirect({ pathname: "/login", searchStr: "", hash: "" }),
		undefined,
	);
});

test("validateLoginSearch keeps only sanitized redirect values", () => {
	assert.deepEqual(
		validateLoginSearch({ redirect: "/en/universities/ius?faculty=fens" }),
		{ redirect: "/en/universities/ius?faculty=fens" },
	);
	assert.deepEqual(
		validateLoginSearch({ redirect: "https://evil.example" }),
		{},
	);
	assert.deepEqual(validateLoginSearch({ redirect: "/login" }), {});
	assert.deepEqual(validateLoginSearch({}), {});
});

test("explicit header and menu login links omit redirect while action triggers pass it", () => {
	const header = readText("../src/components/header/Header.tsx");
	const menu = readText("../src/components/header/MenuButton.tsx");
	const authPage = readText("../src/components/auth/AuthPage.tsx");
	const bookmarkButton = readText("../src/components/ui/BookmarkButton.tsx");
	const forum = readText("../src/components/universities/UniversityForum.tsx");
	const thread = readText("../src/components/universities/ForumThreadCard.tsx");
	const vote = readText("../src/components/universities/ForumVote.tsx");
	const profile = readText("../src/components/profile/ProfilePage.tsx");
	const account = readText("../src/components/profile/AccountPage.tsx");

	assert.doesNotMatch(header, /redirect/);
	assert.doesNotMatch(menu, /redirect/);
	assert.match(authPage, /sanitizeRedirect/);
	assert.match(authPage, /href:\s*redirect/);
	assert.match(authPage, /to:\s*"\/\{-\$locale\}\/dashboard"/);

	for (const source of [
		bookmarkButton,
		forum,
		thread,
		vote,
		profile,
		account,
	]) {
		assert.match(source, /buildLoginRedirect/);
		assert.match(source, /redirect/);
	}
});
