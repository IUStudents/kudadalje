import { describe, expect, it } from "vitest";
import {
	createQuestionBodySchema,
	createReplyBodySchema,
	voteBodySchema,
} from "../../src/contracts/forum.js";
import { can, ROLES } from "../../src/lib/permissions.js";

describe("forum inputs", () => {
	it("allows only signed unit vote values", () => {
		for (const value of [1, -1, 0, 2, null, "1", false])
			expect(voteBodySchema.safeParse({ voteValue: value }).success).toBe(
				value === 1 || value === -1,
			);
	});
	it.each(ROLES)("allows %s to ask and answer", (role) => {
		expect(can(role, "postQuestion")).toBe(true);
		expect(can(role, "answerQuestion")).toBe(true);
	});
	it("trims input, preserves line breaks and allows title-only questions", () => {
		expect(createQuestionBodySchema.parse({ title: "  Šta? " })).toEqual({
			title: "Šta?",
			body: "",
		});
		expect(createReplyBodySchema.parse({ body: "  A  B\nC  " })).toEqual({
			body: "A  B\nC",
		});
		expect(createQuestionBodySchema.safeParse({ title: " " }).success).toBe(
			false,
		);
		expect(createReplyBodySchema.safeParse({ body: " \n" }).success).toBe(
			false,
		);
	});
	it("enforces the three independent limits", () => {
		const max = { title: "a".repeat(150), body: "b".repeat(3000) };
		expect(createQuestionBodySchema.safeParse(max).success).toBe(true);
		for (const field of ["title", "body"] as const)
			expect(
				createQuestionBodySchema.safeParse({
					...max,
					[field]: `${max[field]}!`,
				}).success,
			).toBe(false);
		for (const n of [2000, 2001])
			expect(
				createReplyBodySchema.safeParse({ body: "a".repeat(n) }).success,
			).toBe(n === 2000);
	});
});
