import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import bs from "../content/locale/bs/auth.json";
import en from "../content/locale/en/auth.json";
import LoginForm from "../src/components/auth/LoginForm";

vi.mock("@tanstack/react-router", () => ({ useParams: () => undefined }));

afterEach(cleanup);

it.each([
	{ t: bs, identifier: "Student_1" },
	{ t: en, identifier: "member+test@example.com" },
])("submits $identifier through the same login field", ({ t, identifier }) => {
	const onSubmit = vi.fn();
	render(<LoginForm t={t} onSubmit={onSubmit} />);
	const input = screen.getByRole("textbox", { name: t.login.identifier });
	expect(input.getAttribute("autocomplete")).toBe("username");
	fireEvent.change(input, { target: { value: `  ${identifier}  ` } });
	const password = " pass word ";
	fireEvent.change(screen.getByLabelText(t.password), {
		target: { value: password },
	});
	fireEvent.click(screen.getByRole("checkbox"));
	fireEvent.click(screen.getByRole("button", { name: t.login.action }));
	expect(onSubmit).toHaveBeenCalledWith({
		identifier,
		password,
		rememberMe: true,
	});
});

it("focuses the invalid identifier and clears the error when corrected", () => {
	const onSubmit = vi.fn();
	render(<LoginForm t={bs} onSubmit={onSubmit} />);
	const input = screen.getByLabelText(bs.login.identifier);
	fireEvent.change(screen.getByLabelText(bs.password), {
		target: { value: "test-password" },
	});
	for (const value of ["  ", "ab", "a b", "user@", "a@@b", "a".repeat(255)]) {
		fireEvent.change(input, { target: { value } });
		fireEvent.click(screen.getByRole("button", { name: bs.login.action }));
		expect(document.activeElement).toBe(input);
		expect(input.getAttribute("aria-describedby")).toBe(
			screen.getByText(bs.login.identifierError).id,
		);
		expect(onSubmit).not.toHaveBeenCalled();
	}
	fireEvent.change(input, { target: { value: "abc" } });
	expect(screen.queryByText(bs.login.identifierError)).toBeNull();
});
