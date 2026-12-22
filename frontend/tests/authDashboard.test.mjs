import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, afterEach, beforeEach, test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { createServer } from "vite";

// Load the same TypeScript modules as the app, without a listener.
const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const api = await vite.ssrLoadModule("/src/lib/api.ts");
const { getAuthHrefs, localizeHref } = await vite.ssrLoadModule(
	"/src/data/navigation.ts",
);

const readText = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const sessionSource = readText("../src/lib/auth.tsx");
const apiSource = readText("../src/lib/api.ts");
const authPageSource = readText("../src/components/auth/AuthPage.tsx");
const dashboardSource = readText("../src/components/profile/DashboardPage.tsx");
const loginFormSource = readText("../src/components/auth/LoginForm.tsx");
const caddySources = [
	"../../Caddyfile.local",
	"../../staging.caddy",
	"../../production.caddy",
].map(readText);

const realDateNow = Date.now;
let calls;
let now;
let responder;
let client;
const getProfile = (id) => client.fetchQuery(api.dashboardQuery(id));

function jsonResponse(status, payload) {
	return {
		ok: status >= 200 && status < 300,
		status,
		type: "basic",
		json: async () => payload,
	};
}

function userPayload(id = "user-1") {
	return {
		user: {
			id,
			username: "member",
			email: "member@example.com",
			firstName: "Test",
			lastName: "Member",
			role: "user",
			locale: "bs",
			avatarUrl: null,
		},
	};
}

function profilePayload(id = "user-1") {
	return {
		profile: {
			...userPayload(id).user,
			bio: null,
			universityId: null,
			facultyId: null,
			programId: null,
			graduationYear: null,
			emailVerified: true,
			createdAt: "2026-12-21T00:00:00.000Z",
		},
		savedQuiz: { quizResults: [] },
	};
}

beforeEach(() => {
	calls = [];
	now = 1_700_000_000_000;
	responder = async () => {
		throw new Error("Unexpected fetch");
	};
	client = new QueryClient();
	Object.defineProperty(globalThis, "window", {
		configurable: true,
		value: {},
	});
	globalThis.fetch = async (path, init = {}) => {
		calls.push({ path, init });
		return responder(path, init);
	};
	Date.now = () => now;
});

afterEach(() => {
	Date.now = realDateNow;
	delete globalThis.fetch;
	delete globalThis.window;
	client.clear();
});

test("auth checks distinguish expiry, invalid credentials and service failures", async () => {
	responder = async () => jsonResponse(200, userPayload());
	assert.deepEqual(await api.getCurrentUser(), userPayload());
	assert.equal(calls[0].path, "/api/auth/me");
	assert.equal(calls[0].init.credentials, "include");
	assert.equal(calls[0].init.cache, "no-store");

	responder = async () => jsonResponse(401, { title: "Unauthorized" });
	await assert.rejects(api.getCurrentUser(), api.UnauthenticatedError);
	await assert.rejects(
		api.login({
			identifier: "member@example.com",
			password: "secret-password",
			rememberMe: true,
		}),
		api.UnauthenticatedError,
	);
	const loginCall = calls.at(-1);
	assert.equal(loginCall.path, "/api/auth/login");
	assert.equal(loginCall.init.method, "POST");
	assert.equal(loginCall.init.credentials, "include");
	assert.equal(loginCall.init.cache, "no-store");
	assert.deepEqual(JSON.parse(loginCall.init.body), {
		identifier: "member@example.com",
		password: "secret-password",
		rememberMe: true,
	});

	responder = async () => jsonResponse(500, { title: "Server error" });
	await assert.rejects(
		api.login({ identifier: "member@example.com", password: "secret" }),
		(error) =>
			error instanceof api.ApiError &&
			!(error instanceof api.UnauthenticatedError) &&
			error.status === 500,
	);

	responder = async () => {
		throw new TypeError("offline");
	};
	await assert.rejects(api.getCurrentUser(), api.ApiNetworkError);
});

test("dashboard query expires after 30 seconds and rejects a mismatched owner", async () => {
	let profileCalls = 0;
	responder = async (path) => {
		if (path === "/api/users/me") {
			profileCalls += 1;
			return jsonResponse(200, profilePayload());
		}
		if (path === "/api/auth/login") return jsonResponse(200, userPayload());
		if (path === "/api/auth/logout")
			return {
				ok: false,
				status: 303,
				type: "basic",
				json: async () => ({}),
			};
		throw new Error(`Unexpected fetch: ${path}`);
	};

	await getProfile("user-1");
	now += api.DASHBOARD_CACHE_TTL_MS - 1;
	await getProfile("user-1");
	assert.equal(profileCalls, 1);

	now += 2;
	await getProfile("user-1");
	assert.equal(profileCalls, 2);

	await api.login({ identifier: "member@example.com", password: "secret" });
	client.removeQueries({ queryKey: api.profileKey });
	await getProfile("user-1");
	assert.equal(profileCalls, 3);

	await api.logout();
	client.removeQueries({ queryKey: api.profileKey });
	const logoutCall = calls.at(-1);
	assert.equal(logoutCall.path, "/api/auth/logout");
	assert.equal(logoutCall.init.credentials, "include");
	assert.equal(logoutCall.init.cache, "no-store");
	assert.equal(logoutCall.init.redirect, "manual");
	await getProfile("user-1");
	assert.equal(profileCalls, 4);

	client.removeQueries({ queryKey: api.profileKey });
	responder = async () => jsonResponse(200, profilePayload("other-user"));
	await assert.rejects(getProfile("user-1"), api.ApiProtocolError);
	responder = async () => jsonResponse(200, profilePayload());
	assert.equal((await getProfile("user-1")).profile.id, "user-1");
});

test("auth navigation preserves locale and redirects on session expiry", () => {
	assert.deepEqual(getAuthHrefs("bs"), {
		login: "/login",
		signup: "/signup",
	});
	assert.deepEqual(getAuthHrefs("en"), {
		login: "/en/login",
		signup: "/en/signup",
	});
	assert.equal(localizeHref("/dashboard", "bs"), "/dashboard");
	assert.equal(localizeHref("/dashboard", "en"), "/en/dashboard");

	assert.ok(authPageSource.includes('to: "/{-$locale}/dashboard"'));
	assert.ok(dashboardSource.includes('to: "/{-$locale}/login"'));
	assert.ok(authPageSource.includes("params: (prev) => ({ ...prev })"));
	assert.ok(dashboardSource.includes("params: (prev) => ({ ...prev })"));
	assert.ok(dashboardSource.includes("expireSession()"));
});

test("invalid account and dashboard payloads cannot render private content", async () => {
	for (const payload of [
		null,
		{},
		{ user: {} },
		{ user: { ...userPayload().user, role: "unknown" } },
	]) {
		responder = async () => jsonResponse(200, payload);
		await assert.rejects(api.getCurrentUser(), api.ApiProtocolError);
		await assert.rejects(
			api.login({ identifier: "member@example.com", password: "secret" }),
			api.ApiProtocolError,
		);
	}
	for (const payload of [
		{},
		{ profile: profilePayload().profile },
		{ ...profilePayload(), savedQuiz: { quizResults: [null] } },
	]) {
		responder = async () => jsonResponse(200, payload);
		await assert.rejects(getProfile("user-1"), api.ApiProtocolError);
	}
});

const postItem = {
	id: "q1",
	universitySlug: "ius",
	title: "Question",
	body: "Details",
	status: "visible",
	replyCount: 2,
	createdAt: "2026-12-21T00:00:00.000Z",
};
const replyItem = {
	id: "r1",
	body: "Answer",
	status: "pending",
	createdAt: "2026-12-21T00:00:00.000Z",
	question: { id: "q1", title: "Question", universitySlug: "ius" },
};
const activitySections = [
	["posts", api.getMyPosts, postItem],
	["replies", api.getMyReplies, replyItem],
];
const activityPage = (items) => ({ items, page: 1, pageSize: 20, total: 21 });

test("dashboard activity is cached per account and page and cleared with the profile", async () => {
	for (const [section, load, item] of activitySections) {
		calls = [];
		responder = async () => jsonResponse(200, activityPage([item]));
		const get = (userId, page) =>
			client.fetchQuery(api.activityQuery(userId, section, page, load));
		assert.deepEqual((await get("user-1", 1)).items, [item]);
		await get("user-1", 1);
		await get("user-1", 2);
		await get("user-2", 1);
		assert.deepEqual(
			calls.map(({ path }) => path),
			[1, 2, 1].map((page) => `/api/users/me/${section}?page=${page}`),
		);
		client.removeQueries({ queryKey: api.profileKey });
		await get("user-1", 1);
		assert.equal(calls.length, 4);
	}
});

test("invalid activity is rejected and expiry stays distinguishable", async () => {
	for (const [, load, item] of activitySections) {
		for (const payload of [
			null,
			{},
			activityPage([null]),
			activityPage([{ ...item, id: undefined }]),
			activityPage([{ ...item, status: "hidden" }]),
			{ ...activityPage([item]), pageSize: 0 },
		]) {
			responder = async () => jsonResponse(200, payload);
			await assert.rejects(load(1), api.ApiProtocolError);
		}
		responder = async () => jsonResponse(401, {});
		await assert.rejects(load(1), api.UnauthenticatedError);
	}
});

test("bookmarks request localized names and reject incomplete links", async () => {
	const program = {
		type: "program",
		id: "p1",
		name: "Program",
		universitySlug: "ius",
		facultySlug: "fens",
		programSlug: "program",
		createdAt: "2026-12-21T00:00:00.000Z",
	};
	const faculty = { ...program, type: "faculty", programSlug: null };
	const university = { ...faculty, type: "university", facultySlug: null };
	for (const locale of ["bs", "en"]) {
		responder = async () =>
			jsonResponse(200, activityPage([university, faculty, program]));
		assert.equal((await api.getMyBookmarks(locale)(2)).items.length, 3);
		assert.equal(
			calls.at(-1).path,
			`/api/users/me/bookmarks?page=2&locale=${locale}`,
		);
	}
	for (const item of [
		null,
		{ ...program, programSlug: null },
		{ ...faculty, facultySlug: null },
		{ ...university, type: "other" },
	]) {
		responder = async () => jsonResponse(200, activityPage([item]));
		await assert.rejects(api.getMyBookmarks("bs")(1), api.ApiProtocolError);
	}
});

test("shared authentication never falls back to a demo identity", () => {
	for (const source of [
		authPageSource,
		dashboardSource,
		readText("../src/components/profile/DashboardActivity.tsx"),
		readText("../src/components/profile/DashboardBookmarks.tsx"),
		sessionSource,
		readText("../src/components/header/Header.tsx"),
		readText("../src/components/header/AccountMenu.tsx"),
	]) {
		assert.doesNotMatch(source, /VITE_SHOW_DEMO_ACCOUNTS|useDemoSession/);
	}
});

function translationKeys(value, prefix = "") {
	if (!value || typeof value !== "object" || Array.isArray(value))
		return new Set();
	const keys = new Set();
	for (const [key, child] of Object.entries(value)) {
		const path = prefix ? `${prefix}.${key}` : key;
		keys.add(path);
		for (const nested of translationKeys(child, path)) keys.add(nested);
	}
	return keys;
}

function valueAt(object, path) {
	return path.split(".").reduce((current, key) => current?.[key], object);
}

test("auth and dashboard copy is complete in Bosnian and English", () => {
	const required = {
		common: [
			"header.retry",
			"header.retrySession",
			"header.sessionError",
			"header.checking",
		],
		auth: [
			"login.pending",
			"login.authChecking",
			"login.authCheckError",
			"login.invalidCredentials",
			"login.serviceError",
		],
		profile: [
			"dashboard.loading",
			"dashboard.errorTitle",
			"dashboard.errorText",
			"dashboard.retry",
			"dashboard.logoutError",
			"dashboard.activityLoading",
			"dashboard.activityError",
			"dashboard.pending",
			"dashboard.previous",
			"dashboard.next",
			"dashboard.page",
		],
	};

	for (const [namespace, paths] of Object.entries(required)) {
		const en = JSON.parse(readText(`../content/locale/en/${namespace}.json`));
		const bs = JSON.parse(readText(`../content/locale/bs/${namespace}.json`));
		assert.deepEqual(translationKeys(bs), translationKeys(en));
		for (const path of paths)
			for (const translations of [en, bs]) {
				const value = valueAt(translations, path);
				assert.equal(typeof value, "string", `${namespace}.${path}`);
				assert.ok(value.trim(), `${namespace}.${path}`);
			}
	}
});

test("credentials and private responses are not persisted or shared-cached", () => {
	for (const source of [
		apiSource,
		sessionSource,
		authPageSource,
		dashboardSource,
		loginFormSource,
	])
		assert.doesNotMatch(source, /localStorage|sessionStorage|document\.cookie/);
	assert.doesNotMatch(apiSource, /console\./);
	assert.equal((apiSource.match(/credentials: "include"/g) ?? []).length, 2);
	assert.equal((apiSource.match(/cache: "no-store"/g) ?? []).length, 2);
	for (const caddy of caddySources) {
		assert.doesNotMatch(caddy, /^\s*cache\b/im);
		assert.doesNotMatch(caddy, /Cache-Control/i);
	}
});
