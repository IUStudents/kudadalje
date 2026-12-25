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
const dashboardRoute = await vite.ssrLoadModule(
	"/src/routes/{-$locale}/dashboard.tsx",
);
const dashboardContent = await vite.ssrLoadModule(
	"/src/components/profile/DashboardContent.tsx",
);
const registerForm = await vite.ssrLoadModule(
	"/src/components/auth/RegisterForm.tsx",
);
const { getAuthHrefs, localizeHref } = await vite.ssrLoadModule(
	"/src/data/navigation.ts",
);

const readText = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const sessionSource = readText("../src/lib/auth.tsx");
const apiSource = readText("../src/lib/api.ts");
const authPageSource = readText("../src/components/auth/AuthPage.tsx");
const dashboardSource = readText("../src/components/profile/DashboardPage.tsx");
const loginFormSource = readText("../src/components/auth/LoginForm.tsx");
const registerFormSource = readText("../src/components/auth/RegisterForm.tsx");
const verificationSource = readText(
	"../src/components/auth/VerificationPage.tsx",
);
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

test("registration posts the exact backend payload without confirmation password", async () => {
	const input = {
		firstName: "Aida",
		lastName: "Test",
		username: "aida_1",
		email: "aida@example.com",
		password: "SecurePass1!",
		role: "user",
		locale: "bs",
		termsAccepted: true,
		termsVersion: api.TERMS_VERSION,
	};
	responder = async () =>
		jsonResponse(201, {
			...userPayload(),
			verificationRequired: true,
			emailDelivery: "sent",
		});
	const result = await api.register(input);
	assert.equal(calls[0].path, "/api/auth/register");
	assert.equal(calls[0].init.method, "POST");
	assert.equal(calls[0].init.credentials, "include");
	assert.equal(calls[0].init.cache, "no-store");
	assert.deepEqual(JSON.parse(calls[0].init.body), input);
	assert.equal("confirmPassword" in JSON.parse(calls[0].init.body), false);
	assert.equal(result.emailDelivery, "sent");
});

test("registration maps both UI roles to the exact backend payload", () => {
	const base = {
		firstName: " Aida ",
		lastName: " Test ",
		username: " aida_1 ",
		email: " aida@example.com ",
		password: "SecurePass1!",
	};
	assert.deepEqual(
		registerForm.toRegisterRequest({ ...base, role: "highSchool" }, "bs"),
		{
			...base,
			firstName: "Aida",
			lastName: "Test",
			username: "aida_1",
			email: "aida@example.com",
			role: "user",
			locale: "bs",
			termsAccepted: true,
			termsVersion: api.TERMS_VERSION,
		},
	);
	assert.deepEqual(
		registerForm.toRegisterRequest({ ...base, role: "helpingOut" }, "en"),
		{
			...base,
			firstName: "Aida",
			lastName: "Test",
			username: "aida_1",
			email: "aida@example.com",
			role: "student",
			locale: "en",
			termsAccepted: true,
			termsVersion: api.TERMS_VERSION,
		},
	);
	assert.doesNotMatch(registerFormSource, /confirmPassword:\s/);
});

test("registration pending state blocks duplicate submission and clears passwords only after success", () => {
	assert.match(
		registerFormSource,
		/if \(pending \|\| submitting\.current\) return/,
	);
	assert.match(registerFormSource, /disabled=\{pending\}/);
	assert.match(
		registerFormSource,
		/if \(success\) \{[\s\S]*setPassword\(""\);[\s\S]*setConfirmPassword\(""\);/,
	);
});

test("registration outcomes and server conflicts stay localized and non-sensitive", () => {
	assert.match(authPageSource, /email_already_registered/);
	assert.match(authPageSource, /username_already_registered/);
	assert.match(authPageSource, /setRegisterFieldError\(field\)/);
	assert.match(authPageSource, /registrationNotice: "created"/);
	assert.match(
		authPageSource,
		/registrationNotice:[\s\S]*result\.emailDelivery === "sent" \? "sent" : "failed"/,
	);
	assert.match(authPageSource, /to: "\/\{-\$locale\}\/signup\/verification"/);
	assert.match(
		authPageSource,
		/params: \{ locale: locale === "en" \? "en" : undefined \}/,
	);
	assert.doesNotMatch(
		authPageSource,
		/localStorage|sessionStorage|document\.cookie|console\.log/,
	);
});

test("API errors preserve backend field metadata", async () => {
	responder = async () =>
		jsonResponse(409, {
			title: "Conflict",
			detail: "Username already registered",
			code: "username_already_registered",
			field: "username",
		});
	await assert.rejects(api.register({}), (error) => {
		assert.equal(error.code, "username_already_registered");
		assert.equal(error.field, "username");
		assert.equal(error.status, 409);
		return true;
	});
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

test("shared authentication never falls back to a demo identity", () => {
	for (const source of [
		authPageSource,
		dashboardSource,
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

test("auth login errors render distinct localized copy and actions", () => {
	for (const key of [
		"invalidCredentials",
		"accountPending",
		"accountSuspended",
		"validationError",
		"serviceError",
		"verificationAction",
	]) {
		assert.match(authPageSource, new RegExp(`t\\.login\\.${key}`));
	}
	assert.match(authPageSource, /error\.code === "account_pending"/);
	assert.match(authPageSource, /error\.code === "account_suspended"/);
	assert.match(authPageSource, /error\.code === "invalid_credentials"/);
	assert.match(authPageSource, /to="\/\{-\$locale\}\/signup\/verification"/);
});

test("auth registration copy is complete in Bosnian and English", () => {
	const authEn = JSON.parse(readText("../content/locale/en/auth.json"));
	const authBs = JSON.parse(readText("../content/locale/bs/auth.json"));
	assert.deepEqual(translationKeys(authBs), translationKeys(authEn));
	for (const path of [
		"login.invalidCredentials",
		"login.accountPending",
		"login.accountSuspended",
		"login.validationError",
		"login.serviceError",
		"login.verificationAction",
		"signup.pending",
		"signup.validationError",
		"signup.conflictError",
		"signup.serviceError",
		"usernameError",
		"signupPasswordError",
	]) {
		for (const translations of [authEn, authBs]) {
			const value = valueAt(translations, path);
			assert.equal(typeof value, "string", `auth.${path}`);
			assert.ok(value.trim(), `auth.${path}`);
		}
	}
});

test("shared auth and dashboard copy is complete in Bosnian and English", () => {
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
			"dashboard.unavailableTitle",
			"dashboard.unavailableText",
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
		registerFormSource,
		verificationSource,
	])
		assert.doesNotMatch(source, /localStorage|sessionStorage|document\.cookie/);
	assert.doesNotMatch(apiSource, /console\./);
	assert.equal((apiSource.match(/credentials: "include"/g) ?? []).length, 3);
	assert.equal((apiSource.match(/cache: "no-store"/g) ?? []).length, 3);
	for (const caddy of caddySources) {
		assert.doesNotMatch(caddy, /^\s*cache\b/im);
		assert.doesNotMatch(caddy, /Cache-Control/i);
	}
});

test("dashboard content API functions use canonical owner-only paths and queries", async () => {
	responder = async () =>
		jsonResponse(200, { items: [], page: 1, pageSize: 20, total: 0 });

	await api.getMyPosts(1, 20);
	assert.equal(calls.at(-1).path, "/api/users/me/posts?page=1&pageSize=20");
	assert.equal(calls.at(-1).init.credentials, "include");
	assert.equal(calls.at(-1).init.cache, "no-store");

	await api.getMyReplies(2, 5);
	assert.equal(calls.at(-1).path, "/api/users/me/replies?page=2&pageSize=5");

	await api.getMyBookmarks(3, 10, "en");
	assert.equal(
		calls.at(-1).path,
		"/api/users/me/bookmarks?page=3&pageSize=10&locale=en",
	);
	assert.ok(calls.every(({ path }) => !path.includes("userId")));
});

test("dashboard route normalizes only supported tabs and stays client-rendered", () => {
	const validateSearch = dashboardRoute.Route.options.validateSearch;
	for (const tab of ["posts", "replies", "bookmarks", "results"]) {
		assert.deepEqual(validateSearch({ tab }), { tab });
	}
	for (const tab of [undefined, "", "invalid", 1, ["posts"]]) {
		assert.deepEqual(validateSearch({ tab }), { tab: undefined });
	}
	assert.equal(dashboardRoute.Route.options.ssr, false);
});

test("dashboard tab options isolate identity, locale and page size and derive pagination", () => {
	const posts = api.dashboardTabOptions("user-1", "posts", "bs");
	const samePosts = api.dashboardTabOptions("user-1", "posts", "bs");
	const otherUser = api.dashboardTabOptions("user-2", "posts", "bs");
	const englishBookmarks = api.dashboardTabOptions("user-1", "bookmarks", "en");
	assert.deepEqual(posts.queryKey, samePosts.queryKey);
	assert.notDeepEqual(posts.queryKey, otherUser.queryKey);
	assert.notDeepEqual(posts.queryKey, englishBookmarks.queryKey);
	assert.equal(posts.staleTime, 15_000);
	assert.equal(posts.gcTime, 300_000);
	assert.equal(posts.retry, false);
	assert.equal(posts.refetchOnWindowFocus, false);
	assert.equal(posts.refetchOnReconnect, false);
	assert.equal(
		posts.getNextPageParam({ items: [], page: 1, pageSize: 20, total: 21 }),
		undefined,
	);
	assert.equal(
		posts.getNextPageParam({ items: [{}], page: 1, pageSize: 20, total: 20 }),
		undefined,
	);
	assert.equal(
		posts.getNextPageParam({ items: [{}], page: 1, pageSize: 20, total: 21 }),
		2,
	);
	assert.equal(
		posts.getNextPageParam({ items: [{}], page: 2, pageSize: 20, total: 40 }),
		undefined,
	);
});

test("dashboard query cache cleanup cancels and removes only the selected owner", () => {
	const first = api.dashboardTabOptions("user-1", "posts", "bs");
	const second = api.dashboardTabOptions("user-2", "posts", "bs");
	client.setQueryData(first.queryKey, {
		pages: [{ items: [] }],
		pageParams: [1],
	});
	client.setQueryData(second.queryKey, {
		pages: [{ items: [] }],
		pageParams: [1],
	});
	api.clearDashboardCache(client, "user-1");
	assert.equal(client.getQueryData(first.queryKey), undefined);
	assert.ok(client.getQueryData(second.queryKey));
});

test("real dashboard content stays lazy and never substitutes demo data", () => {
	assert.match(dashboardSource, /<DashboardContent/);
	assert.match(dashboardSource, /value=\{selectedTab\}/);
	assert.match(dashboardSource, /onChange=\{onChange\}/);
	assert.match(dashboardSource, /dashboardTabOptions/);
	assert.doesNotMatch(dashboardSource, /activeSection/);
	assert.doesNotMatch(
		dashboardSource,
		/useDemoSession|VITE_SHOW_DEMO_ACCOUNTS/,
	);
	assert.doesNotMatch(dashboardSource, /unavailableTitle/);
	assert.doesNotMatch(dashboardSource, /fetch.*quiz|quiz-results/);
});

test("dashboard content source includes bilingual states, status labels, linking, and pagination", () => {
	const contentSource = readText(
		"../src/components/profile/DashboardContent.tsx",
	);
	const pageSource = readText("../src/components/profile/DashboardPage.tsx");
	assert.match(pageSource, /useInfiniteQuery/);
	assert.match(pageSource, /dashboardTabOptions/);
	assert.match(contentSource, /reply-/);
	assert.match(contentSource, /loadMore/);
	assert.match(contentSource, /mergeItems/);
	assert.match(contentSource, /hasNextPage/);
	assert.match(contentSource, /UnauthenticatedError/);
	assert.match(contentSource, /programLink/);
	assert.match(contentSource, /statusLabel/);
	assert.doesNotMatch(contentSource, /clearDashboardCache/);
	assert.deepEqual(
		dashboardContent.mergeItems(
			[{ id: "post-1" }],
			[{ id: "post-1" }, { id: "post-2" }],
		),
		[{ id: "post-1" }, { id: "post-2" }],
	);
	assert.deepEqual(
		dashboardContent.mergeItems(
			[{ type: "program", id: "same" }],
			[
				{ type: "faculty", id: "same" },
				{ type: "program", id: "same" },
			],
		),
		[
			{ type: "program", id: "same" },
			{ type: "faculty", id: "same" },
		],
	);
	for (const language of ["en", "bs"]) {
		const profile = JSON.parse(
			readText(`../content/locale/${language}/profile.json`),
		);
		for (const path of [
			"dashboard.content.loading",
			"dashboard.content.errorTitle",
			"dashboard.content.errorText",
			"dashboard.content.retry",
			"dashboard.content.loadMore",
			"dashboard.content.loadingMore",
			"dashboard.status.visible",
			"dashboard.status.pending",
			"dashboard.replyCount",
			"dashboard.score",
			"dashboard.savedAt",
		]) {
			const value = valueAt(profile, path);
			assert.equal(typeof value, "string", `profile.${path}`);
			assert.ok(value.trim(), `profile.${path}`);
		}
	}
});
