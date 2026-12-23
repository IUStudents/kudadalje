import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, test } from "vitest";
import AccountSections from "../src/components/ui/AccountSections";

const tabs = ["posts", "replies", "bookmarks", "results"] as const;
const labels = {
	posts: "Posts",
	replies: "Replies",
	bookmarks: "Bookmarks",
	results: "Results",
};

function ControlledSections() {
	const [value, setValue] = useState<(typeof tabs)[number]>("posts");
	return (
		<AccountSections
			tabs={tabs}
			initial="posts"
			value={value}
			labels={labels}
			label="Activity"
			onChange={setValue}
		>
			{(tab) => <span>{tab}</span>}
		</AccountSections>
	);
}

describe("AccountSections", () => {
	afterEach(() => cleanup());

	test("controlled selection updates both controls and only the selected panel", async () => {
		const user = userEvent.setup();
		render(<ControlledSections />);

		await user.click(screen.getByRole("tab", { name: "Replies" }));
		expect(
			screen
				.getByRole("tab", { name: "Replies" })
				.getAttribute("aria-selected"),
		).toBe("true");
		expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
			"replies",
		);
		expect(screen.getByRole("tabpanel").textContent).toContain("replies");
	});

	test("uncontrolled selection still follows native select and keyboard tab activation", async () => {
		const user = userEvent.setup();
		render(
			<AccountSections
				tabs={tabs}
				initial="posts"
				labels={labels}
				label="Activity"
			>
				{(tab) => <span>{tab}</span>}
			</AccountSections>,
		);

		await user.selectOptions(screen.getByRole("combobox"), "bookmarks");
		expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
			"bookmarks",
		);
		await user.click(screen.getByRole("tab", { name: "Bookmarks" }));
		expect(screen.getByRole("tabpanel").textContent).toContain("bookmarks");

		await user.click(screen.getByRole("tab", { name: "Bookmarks" }));
		await user.keyboard("{ArrowRight}");
		expect(
			screen
				.getByRole("tab", { name: "Results" })
				.getAttribute("aria-selected"),
		).toBe("true");
	});
});
