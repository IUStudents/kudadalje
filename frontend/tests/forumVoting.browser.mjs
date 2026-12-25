// Run only with the disposable forum_test database and published fixture.
import assert from "node:assert/strict";
import { test } from "node:test";
import bs from "../content/locale/bs/universityDetail.json" with {
	type: "json",
};
import en from "../content/locale/en/universityDetail.json" with {
	type: "json",
};
import { baseURL, forumBrowser } from "./forumBrowser.mjs";

async function checkVotePlacement(page) {
	const boxes = await page
		.locator("#forum article fieldset")
		.evaluateAll((groups) =>
			groups.map((group) => {
				const post = group.closest("article, li");
				const date = post.querySelector("time").getBoundingClientRect();
				const vote = group.getBoundingClientRect();
				const row = post.querySelector(":scope > .border-t");
				const rect = row.getBoundingClientRect();
				const reply = row
					.querySelector('[data-action="reply"]')
					.getBoundingClientRect();
				return {
					rightGap: Math.abs(date.right - vote.right),
					below: vote.top > rect.top && rect.top >= date.bottom,
					aligned:
						Math.abs(rect.right - vote.right) < 2 && reply.right <= vote.left,
				};
			}),
		);
	assert.equal(boxes.length, 3);
	for (const box of boxes) {
		assert.ok(box.rightGap < 2);
		assert.ok(box.below && box.aligned);
	}
	assert.ok(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	);
}

test("member votes, guest return, rollback and reply target sizes", {
	skip: !baseURL,
}, async (t) => {
	const { setup, issues } = await forumBrowser(t);
	const author = await setup(1440, "light", "user");
	const member = await setup(360, "dark", "student");
	async function loginAs(page, account) {
		const r = await page.request.post("/api/auth/login", {
			data: { identifier: account.email, password: account.password },
		});
		assert.equal(r.status(), 200);
	}
	const page = member.page;
	await loginAs(author.page, author);
	async function create(url, data) {
		const r = await author.page.request.post(url, { data });
		assert.equal(r.status(), 201, await r.text());
		return r.json();
	}
	const question = await create("/api/forum/universities/ius/questions", {
		title: "Vote test",
	});
	const api = `/api/forum/questions/${question.id}`;
	const root = await create(`${api}/replies`, { body: "Root" });
	const child = await create(`${api}/replies`, {
		body: "Child",
		parentId: root.id,
	});
	const childApi = `/api/forum/replies/${child.id}/votes`;
	const path = `/en/universities/ius?faculty=fba&question=${question.id}#reply-${child.id}`;
	const vote = en.forum.vote;
	const group = page.getByRole("group", { name: vote.group, exact: true });
	const target = page.locator(`#reply-${child.id}`);
	const childGroup = target.getByRole("group", { name: vote.replyGroup });
	const up = group.getByRole("button", { name: vote.up });
	const down = group.getByRole("button", { name: vote.down });
	const childUp = childGroup.getByRole("button", { name: vote.up });
	const score = async (container, n) => {
		await container
			.locator('[role="status"]')
			.getByText(vote.score, { exact: true })
			.waitFor({ state: "attached" });
		assert.equal(
			(await container.locator('[role="status"]').textContent()).trim(),
			`${vote.score} ${n}`,
		);
	};
	async function choose(control, method, expected) {
		const [response] = await Promise.all([
			page.waitForResponse(
				(r) => r.url().endsWith("/votes") && r.request().method() === method,
			),
			control.press("Enter"),
		]);
		assert.equal(response.status(), 200, await response.text());
		assert.deepEqual(await response.json(), expected);
		await page
			.locator('fieldset[aria-busy="true"]')
			.first()
			.waitFor({ state: "detached" });
	}
	assert.equal(
		(await page.request.post(childApi, { data: { voteValue: 1 } })).status(),
		401,
	);
	assert.equal(
		(
			await author.page.request.post(`${api}/votes`, { data: { voteValue: 1 } })
		).status(),
		403,
	);
	await page.goto(path);
	await childGroup.waitFor();
	assert.equal(await page.locator('[data-action="manage"]').count(), 0);
	await childGroup.getByRole("link", { name: vote.signInUp }).click();
	await member.login();
	await childUp.waitFor();
	assert.equal(new URL(page.url()).hash, `#reply-${child.id}`);
	assert.equal(await page.locator("#forum-reply").count(), 0);
	assert.equal(await childUp.getAttribute("aria-pressed"), "false");
	await score(childGroup, 0);
	assert.equal(await page.locator('[data-action="manage"]').count(), 0);
	for (const width of [360, 768, 1440]) {
		await page.setViewportSize({ width, height: 860 });
		await checkVotePlacement(page);
	}
	await page.setViewportSize({ width: 360, height: 860 });
	const dimensions = await page
		.locator('#forum [data-action="reply"]')
		.evaluateAll((nodes) =>
			nodes.map((node) => {
				const style = getComputedStyle(node);
				return [
					node.offsetWidth,
					node.offsetHeight,
					style.fontSize,
					style.lineHeight,
				];
			}),
		);
	assert.equal(dimensions.length, 3);
	for (const size of dimensions) {
		assert.deepEqual(size, dimensions[0]);
		assert.ok(size[1] >= 44);
	}
	assert.ok((await childUp.boundingBox()).height >= 44);
	await target.locator('[data-action="reply"]').click();
	await page.locator("#forum-reply").fill("Draft");
	await choose(childUp, "POST", { score: 1, viewerVote: 1 });
	await score(childGroup, 1);
	assert.equal(await page.locator("#forum-reply").inputValue(), "Draft");
	await choose(down, "POST", { score: -1, viewerVote: -1 });
	await score(group, -1);
	await choose(up, "POST", { score: 1, viewerVote: 1 });
	await choose(up, "DELETE", { score: 0, viewerVote: null });
	await score(group, 0);
	let requestCount = 0;
	let release;
	const pause = new Promise((resolve) => {
		release = resolve;
	});
	await page.route("**/questions/*/votes", async (route) => {
		requestCount++;
		await pause;
		await route.abort();
	});
	await down.click();
	await group.locator('[aria-pressed="true"]').waitFor();
	await score(group, -1);
	await up.evaluate((node) => node.click());
	release();
	await page.getByText(vote.failed).waitFor();
	assert.equal(requestCount, 1);
	await score(group, 0);
	await page.unroute("**/questions/*/votes");
	await choose(up, "POST", { score: 1, viewerVote: 1 });
	await page.reload();
	await childUp.waitFor();
	assert.equal(await childUp.getAttribute("aria-pressed"), "true");
	assert.equal(await up.getAttribute("aria-pressed"), "true");
	const ownerReply = await author.page.request.get(`${api}/replies`);
	assert.match(ownerReply.headers()["cache-control"], /private, no-store/);
	assert.equal(
		(await ownerReply.json()).find((r) => r.id === child.id).viewerVote,
		null,
	);
	await author.page.goto(path.replace("/en/", "/"));
	const ownerButton = author.page
		.getByRole("button", { name: bs.forum.vote.up, exact: true })
		.first();
	await ownerButton.waitFor();
	assert.ok(await ownerButton.isDisabled());
	const owner = author.page;
	const article = owner.locator("#forum article");
	const trigger = article.locator('[data-action="manage"]');
	const edit = article.locator('[data-action="edit"]');
	const remove = article.locator('[data-action="delete"]');
	await trigger.waitFor();
	assert.equal(await trigger.count(), 1);
	assert.equal(await edit.isVisible(), false);
	for (const width of [1440, 768, 360]) {
		await owner.setViewportSize({ width, height: 860 });
		const date = await article.locator("time").first().boundingBox();
		const box = await trigger.boundingBox();
		const divider = await article.locator(":scope > .border-t").boundingBox();
		assert.ok(box.y >= date.y + date.height && box.y + box.height <= divider.y);
		assert.ok(Math.abs(box.x + box.width - date.x - date.width) < 2);
		await trigger.click();
		await edit.waitFor();
		const menu = await edit.boundingBox();
		assert.ok(menu.x >= 0 && menu.x + menu.width <= width);
		await article.locator("h3").click();
		await edit.waitFor({ state: "hidden" });
	}
	await trigger.press("Enter");
	await owner.keyboard.press("Tab");
	assert.ok(await edit.evaluate((el) => el === document.activeElement));
	await owner.keyboard.press("Escape");
	await edit.waitFor({ state: "hidden" });
	assert.ok(await trigger.evaluate((el) => el === document.activeElement));
	await trigger.click();
	await edit.click();
	await article.locator('input[name="title"]').waitFor();
	await article
		.getByRole("button", { name: bs.forum.question.cancel, exact: true })
		.click();
	await trigger.waitFor();
	assert.ok(await trigger.evaluate((el) => el === document.activeElement));
	await trigger.click();
	await remove.click();
	await owner.locator("dialog[open]").waitFor();
	await owner.keyboard.press("Escape");
	await owner.locator("dialog[open]").waitFor({ state: "detached" });
	assert.ok(await trigger.evaluate((el) => el === document.activeElement));
	await page.context().clearCookies();
	await childUp.click();
	await childGroup.getByRole("link", { name: vote.signInUp }).waitFor();
	await score(childGroup, 1);
	await loginAs(page, author);
	await page.evaluate(() => window.dispatchEvent(new Event("focus")));
	await childUp.waitFor();
	assert.equal(await childUp.getAttribute("aria-pressed"), "false");
	assert.ok(await childUp.isDisabled());
	await trigger.click();
	await remove.click();
	await owner
		.locator("dialog")
		.getByRole("button", { name: bs.forum.question.confirmDelete })
		.click();
	await article.getByText(bs.forum.deleted).waitFor();
	assert.equal(await trigger.count(), 0);
	assert.deepEqual(issues, []);
});
