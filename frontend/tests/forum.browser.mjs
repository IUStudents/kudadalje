// Use only with the disposable database and published test/fixtures/forum.sql.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};
import { baseURL, forumBrowser } from "./forumBrowser.mjs";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const forum = "/en/universities/ius?faculty=fba";

test("published forum, guest return, member profiles, editor, dashboard links and retained replies", {
	skip: !baseURL,
}, async (t) => {
	const { setup, issues } = await forumBrowser(t);
	const a = await setup(1440, "light", "user"),
		b = await setup(360, "dark", "student");
	const title = `Is this difficult? ${a.username}`;
	const text = "Prvi red\nDrugi red <strong>test</strong>";
	const first = a.page,
		second = b.page;
	t.after(async () => {
		if (issues.length) console.error(issues);
	});
	const denied = await second.request.post(
		"/api/forum/universities/ius/questions",
		{ data: { title } },
	);
	assert.equal(denied.status(), 401);
	await first.goto(forum);
	await first.getByRole("link", { name: en.forum.signIn, exact: true }).click();
	await a.login();
	await first.locator("#question-title").fill(title);
	await button(first, en.forum.question.post).click();
	const card = first.locator("#forum article").filter({ hasText: title });
	await card.waitFor();
	const id = await card.getAttribute("id");
	assert.ok(id);
	const privacy = await first.request.patch("/api/users/me/settings/account", {
		data: { visibility: "members" },
	});
	assert.equal(privacy.status(), 200, await privacy.text());
	await second.goto(forum);
	const guestCard = second.locator("#forum article").filter({ hasText: title });
	await guestCard.getByText("Amira K.", { exact: true }).click();
	await second.getByRole("heading", { name: "Members only" }).waitFor();
	await second.goBack();
	await guestCard.getByRole("link", { name: en.forum.signInReply }).click();
	await b.login();
	const input = second.locator("#forum-reply");
	await input.fill(text);
	assert.match(second.url(), /faculty=fba/);
	const faculties = second.locator("select:visible").first();
	const prior = await faculties.inputValue();
	const next = await faculties
		.locator("option")
		.evaluateAll(
			(opts, old) => opts.find((o) => o.value !== old)?.value,
			prior,
		);
	await faculties.selectOption(next);
	await second.waitForURL((url) => url.searchParams.get("faculty") === next);
	assert.equal(await input.inputValue(), text);
	await second.locator('a[hreflang="bs"]:visible').first().click();
	await button(second, bs.forum.post).waitFor();
	assert.equal(await input.inputValue(), text);
	await input.press("Escape");
	await second.locator("dialog[open] button").first().click();
	assert.equal(await input.inputValue(), text);
	let writes = 0;
	await second.route("**/api/forum/questions/*/replies", (route) => {
		if (route.request().method() === "POST" && ++writes === 1)
			return route.abort();
		return route.continue();
	});
	await input.press("Control+Enter");
	await second.getByText(bs.forum.replyError).waitFor();
	assert.equal(await input.inputValue(), text);
	await input.press("Control+Enter");
	const reply = guestCard.locator("li").filter({ hasText: "Drugi red" });
	await reply.waitFor();
	assert.equal(await reply.locator("p").textContent(), text);
	assert.equal(writes, 2);
	assert.equal(await guestCard.locator('[data-action="delete"]').count(), 0);
	const replyId = await reply.getAttribute("id");
	await second.waitForFunction(
		(id) => document.activeElement?.id === id,
		replyId,
	);
	assert.ok(
		await second.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	await guestCard.getByText("Amira K.", { exact: true }).first().click();
	await second
		.getByRole("heading", { name: "Amira Kovač", exact: true })
		.waitFor();
	await second.locator('main a[href*="universities/ius"]').first().click();
	await second.waitForURL((url) => url.hash === `#${id}`);
	assert.equal(new URL(second.url()).searchParams.get("faculty"), next);
	await first.reload();
	await card.getByText("1 reply", { exact: false }).waitFor();
	assert.equal(await card.locator("li").count(), 0);
	await card.locator('[aria-controls^="replies-"]').click();
	await card.locator("li").waitFor();
	await first.goto("/en/dashboard");
	const post = first.locator("article").filter({ hasText: title });
	await post.locator('[data-action="edit"]').click();
	const edit = first.locator('input[name="title"]');
	await edit.fill(`${title} edited`);
	const concurrent = await first.request.patch(`/api/forum/questions/${id}`, {
		data: { title: `${title} elsewhere`, body: "", revision: 1 },
	});
	assert.equal(concurrent.status(), 200, await concurrent.text());
	await button(first, en.forum.question.save).click();
	await first.getByText(en.forum.question.conflict).waitFor();
	assert.equal(await edit.inputValue(), `${title} edited`);
	await first.getByRole("checkbox", { name: en.forum.question.review }).check();
	await button(first, en.forum.question.save).click();
	await first.getByRole("heading", { name: `${title} edited` }).waitFor();
	for (let i = 0; i < 20; i++) {
		const q = await second.request.post(
			"/api/forum/universities/ius/questions",
			{ data: { title: `Page filler ${i}` } },
		);
		assert.equal(q.status(), 201, await q.text());
	}
	await second.setViewportSize({ width: 768, height: 900 });
	await second.goto("/dashboard?tab=replies");
	await second.getByRole("link", { name: `${title} edited` }).click();
	await second.waitForFunction(
		(id) => document.activeElement?.id === id,
		replyId,
	);
	assert.ok(second.url().includes(`question=${id}`));
	assert.equal(new URL(second.url()).hash, `#${replyId}`);
	const [pageTwo] = await Promise.all([
		second.waitForResponse((r) => r.url().includes("/questions?page=2")),
		button(second, bs.forum.more).click(),
	]);
	assert.equal(
		await second
			.locator("#forum article")
			.filter({ hasText: `${title} edited` })
			.count(),
		1,
	);
	// All three sessions share one loopback IP. Leave enough of the server's
	// request budget for the nested thread, navigation and deletion checks.
	const remaining = Number(pageTwo.headers()["x-ratelimit-remaining"]);
	const reset = Number(pageTwo.headers()["x-ratelimit-reset"]);
	if (remaining < 65 && reset > 0 && reset <= 60)
		await delay(reset * 1000 + 100);

	// A guest replying to an off-page reply should land in its inline editor.
	const c = await setup(360, "light", "user");
	const nested = c.page;
	await nested.goto(`${forum}&question=${id}#${replyId}`);
	const root = nested.locator(`#${replyId}`);
	await root.getByRole("link", { name: en.forum.signInReply }).click();
	await c.login();
	const editor = nested.locator("#forum-reply");
	await root.locator(":scope > form textarea").waitFor();
	assert.equal(new URL(nested.url()).hash, `#${replyId}`);
	assert.equal(new URL(nested.url()).searchParams.get("faculty"), "fba");
	await editor.fill("Nested draft");
	const article = nested.locator(`article[id="${id}"]`);
	await article.locator('[data-action="reply"]').first().click();
	await nested.locator("dialog[open] button").first().click();
	assert.equal(await editor.inputValue(), "Nested draft");
	await editor.fill("");
	await editor.press("Escape");
	await nested.waitForFunction(
		(id) => document.activeElement?.closest("li")?.id === id,
		replyId,
	);
	let parent = root;
	for (let depth = 1; depth <= 5; depth++) {
		await parent.locator(':scope > div > [data-action="reply"]').click();
		await parent.locator(":scope > form textarea").fill(`Level ${depth}`);
		const [response] = await Promise.all([
			nested.waitForResponse(
				(r) => r.url().endsWith("/replies") && r.request().method() === "POST",
			),
			editor.press("Control+Enter"),
		]);
		assert.equal(response.status(), 201, await response.text());
		const child = await response.json();
		assert.equal(child.depth, depth);
		assert.equal(`reply-${child.parentId}`, await parent.getAttribute("id"));
		const childId = `reply-${child.id}`;
		await nested.waitForFunction(
			(key) => document.activeElement?.id === key,
			childId,
		);
		const nextReply = parent.locator(`:scope > ul > li[id="${childId}"]`);
		await nextReply.waitFor();
		assert.ok(
			(await nextReply.boundingBox()).x > (await parent.boundingBox()).x,
		);
		parent = nextReply;
	}
	assert.equal(await parent.locator('[data-action="reply"]').count(), 0);
	assert.ok(
		await nested.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
	await article.getByText("6 replies", { exact: false }).waitFor();
	const deepest = await parent.getAttribute("id");
	await parent.getByRole("link").first().click();
	await nested.locator('main a[href*="universities/ius"]').first().click();
	await nested.waitForFunction(
		(key) => document.activeElement?.id === key,
		deepest,
	);
	await nested.goto("/en/dashboard?tab=replies");
	await nested.locator(`a[href$="#${deepest}"]`).first().click();
	await nested.waitForFunction(
		(key) => document.activeElement?.id === key,
		deepest,
	);

	await first.setViewportSize({ width: 1024, height: 850 });
	await post.locator('[data-action="delete"]').click();
	await button(
		first.locator("dialog"),
		en.forum.question.confirmDelete,
	).click();
	await post.waitFor({ state: "detached" });
	await second.reload();
	await second.getByText(bs.forum.deleted).first().waitFor();
	await second.locator(`#${deepest}`).waitFor();
	await second.locator(`#${replyId}`).waitFor();
	assert.equal(
		await second
			.locator("#forum article")
			.filter({ hasText: bs.forum.deleted })
			.locator("[data-action]")
			.count(),
		0,
	);
	assert.deepEqual(issues, []);
});
