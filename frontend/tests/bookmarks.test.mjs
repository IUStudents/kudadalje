import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { createServer } from "vite";

globalThis.window = {};

const vite = await createServer({
	configFile: false,
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const targetModule = await vite.ssrLoadModule("/src/lib/bookmarkTarget.ts");
const intentModule = await vite.ssrLoadModule("/src/lib/bookmarkIntent.ts");
const catalog = await vite.ssrLoadModule("/src/data/universities.ts");
const transport = await vite.ssrLoadModule("/src/lib/bookmarks.ts");
const {
	bookmarkTargetKey,
	dashboardBookmarkTarget,
	decodeBookmarkKeys,
	resolveBookmark,
} = targetModule;
const { resolveBookmarkIntent } = intentModule;
const {
	getMyBookmarkKeys,
	pendingBookmarkKeys,
	removeMyBookmark,
	runBookmarkWrite,
	saveMyBookmark,
	subscribeBookmarkWrites,
	bookmarkWriteState,
} = transport;

const ids = {
	university: "11111111-1111-4111-8111-111111111111",
	programA: "22222222-2222-4222-8222-222222222222",
	programB: "33333333-3333-4333-8333-333333333333",
};

function keysPayload() {
	return {
		universitySlug: "ius",
		university: { id: ids.university, saved: false },
		programs: [
			{
				facultySlug: "fens",
				programSlug: "computer-science",
				id: ids.programA,
				saved: false,
			},
			{
				facultySlug: "fba",
				programSlug: "computer-science",
				id: ids.programB,
				saved: true,
			},
		],
	};
}

beforeEach(() => {
	globalThis.fetch = async () =>
		new Response(JSON.stringify(keysPayload()), {
			status: 200,
			headers: { "content-type": "application/json" },
		});
});

test("decodes exact status and resolves by the complete program path", () => {
	const response = decodeBookmarkKeys(keysPayload(), "ius");
	assert.deepEqual(
		resolveBookmark(
			{
				type: "program",
				universitySlug: "ius",
				facultySlug: "fba",
				programSlug: "computer-science",
			},
			response,
		),
		{
			status: "ready",
			target: { type: "program", id: ids.programB },
			saved: true,
			key: `program:${ids.programB}`,
		},
	);
	assert.deepEqual(
		resolveBookmark(
			{
				type: "program",
				universitySlug: "other",
				facultySlug: "fba",
				programSlug: "computer-science",
			},
			response,
		),
		{ status: "unavailable" },
	);
	assert.deepEqual(
		resolveBookmark(
			{
				type: "program",
				universitySlug: "ius",
				facultySlug: "fba",
				programSlug: "missing",
			},
			response,
		),
		{ status: "unavailable" },
	);
	assert.equal(
		bookmarkTargetKey({ type: "program", id: ids.programB }),
		`program:${ids.programB}`,
	);
});

test("rejects wrong, malformed and duplicate status entries without coercion", () => {
	assert.throws(() =>
		decodeBookmarkKeys({ ...keysPayload(), universitySlug: "other" }, "ius"),
	);
	assert.throws(() =>
		decodeBookmarkKeys(
			{ ...keysPayload(), university: { id: ids.university, saved: "false" } },
			"ius",
		),
	);
	assert.throws(() =>
		decodeBookmarkKeys(
			{
				...keysPayload(),
				programs: [...keysPayload().programs, keysPayload().programs[0]],
			},
			"ius",
		),
	);
	assert.deepEqual(
		dashboardBookmarkTarget({
			type: "faculty",
			id: ids.programA,
			name: "FENS",
			universitySlug: "ius",
			facultySlug: "fens",
			programSlug: null,
			createdAt: "2026-12-26T00:00:00.000Z",
		}),
		undefined,
	);
});

test("validates typed guest intents against localized catalog destinations", () => {
	const university = catalog.getUniversityBySlug("ius");
	assert.ok(university);
	const faculty = university.faculties[0];
	assert.ok(faculty);
	const program = faculty.programs[0];
	assert.ok(program);

	const universityIntent = {
		locator: { type: "university", universitySlug: university.slug },
		source: "university",
		label: university.fullName.bs,
	};
	assert.equal(
		resolveBookmarkIntent(universityIntent, "bs")?.destination.params.uni,
		university.slug,
	);

	const programIntent = {
		locator: {
			type: "program",
			universitySlug: university.slug,
			facultySlug: faculty.id,
			programSlug: program.slug,
		},
		source: "university",
		faculty: faculty.id,
		anchor: `program-${program.id}`,
		label: program.name.bs,
	};
	assert.equal(
		resolveBookmarkIntent(programIntent, "en")?.destination.search.faculty,
		faculty.id,
	);
	assert.equal(
		resolveBookmarkIntent({ ...programIntent, saved: true }, "bs"),
		undefined,
	);
	assert.equal(
		resolveBookmarkIntent(
			{
				source: "university",
				faculty: faculty.id,
				label: university.fullName.bs,
			},
			"bs",
		),
		undefined,
	);
});

test("transport uses the contract paths and excludes DELETE bodies", async () => {
	const calls = [];
	globalThis.fetch = async (input, init = {}) => {
		calls.push({ input: String(input), init });
		const url = String(input);
		if (url.includes("/keys"))
			return new Response(JSON.stringify(keysPayload()), { status: 200 });
		if (init.method === "POST")
			return new Response(
				JSON.stringify({ type: "program", id: ids.programA, saved: true }),
				{ status: 200 },
			);
		return new Response(
			JSON.stringify({ type: "program", id: ids.programA, saved: false }),
			{ status: 200 },
		);
	};

	await getMyBookmarkKeys("ius");
	await saveMyBookmark({ type: "program", id: ids.programA });
	await removeMyBookmark({ type: "program", id: ids.programA });

	assert.equal(
		calls[0].input,
		"/api/users/me/bookmarks/keys?universitySlug=ius",
	);
	assert.equal(calls[1].input, "/api/users/me/bookmarks");
	assert.equal(calls[1].init.method, "POST");
	assert.deepEqual(JSON.parse(calls[1].init.body), {
		type: "program",
		id: ids.programA,
	});
	assert.equal(
		calls[2].input,
		`/api/users/me/bookmarks?type=program&id=${ids.programA}`,
	);
	assert.equal(calls[2].init.method, "DELETE");
	assert.equal("body" in calls[2].init, false);
});

test("rejects a mismatched write echo", async () => {
	globalThis.fetch = async () =>
		new Response(
			JSON.stringify({ type: "university", id: ids.university, saved: true }),
			{ status: 200 },
		);
	await assert.rejects(
		saveMyBookmark({ type: "program", id: ids.programA }),
		/Invalid bookmark response/,
	);
});

test("per-owner target writes deduplicate, notify and retain failure state", async () => {
	const client = new QueryClient();
	const target = { type: "university", id: ids.university };
	let operations = 0;
	let release;
	const blocker = new Promise((resolve) => {
		release = resolve;
	});
	const operation = () => {
		operations++;
		return blocker;
	};
	const first = runBookmarkWrite(
		client,
		"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
		target,
		"ius",
		operation,
	);
	const second = runBookmarkWrite(
		client,
		"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
		target,
		"ius",
		operation,
	);
	assert.strictEqual(first, second);
	assert.equal(
		bookmarkWriteState(client, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", target)
			.pending,
		true,
	);
	release();
	await first;
	assert.equal(operations, 1);

	await assert.rejects(
		runBookmarkWrite(
			client,
			"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
			target,
			"ius",
			async () => {
				throw new Error("timeout");
			},
		),
		/timeout/,
	);
	assert.equal(
		bookmarkWriteState(client, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", target)
			.error.message,
		"timeout",
	);
});

test("pendingBookmarkKeys tracks program write lifecycle for the owner only", async () => {
	const client = new QueryClient();
	const ownerId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
	const otherOwnerId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
	const target = { type: "program", id: ids.programA };
	const snapshots = [];
	const unsubscribe = subscribeBookmarkWrites(client, () => {
		const next = pendingBookmarkKeys(client, ownerId);
		if (snapshots.at(-1) !== next) snapshots.push(next);
	});

	let release;
	const blocker = new Promise((resolve) => {
		release = resolve;
	});
	const write = runBookmarkWrite(client, ownerId, target, "ius", () => blocker);
	assert.equal(pendingBookmarkKeys(client, ownerId), `program:${ids.programA}`);
	assert.equal(pendingBookmarkKeys(client, otherOwnerId), "");

	release();
	await write;
	assert.equal(pendingBookmarkKeys(client, ownerId), "");
	assert.deepEqual(snapshots, [`program:${ids.programA}`, ""]);

	await assert.rejects(
		runBookmarkWrite(client, ownerId, target, "ius", async () => {
			throw new Error("boom");
		}),
		/boom/,
	);
	assert.equal(pendingBookmarkKeys(client, ownerId), "");
	assert.deepEqual(snapshots, [
		`program:${ids.programA}`,
		"",
		`program:${ids.programA}`,
		"",
	]);
	unsubscribe();
});
