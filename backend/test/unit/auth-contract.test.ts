import { describe, expect, it } from "vitest";
import { registerBodySchema } from "../../src/contracts/auth.js";

const validBody = {
	firstName: " Amina ",
	lastName: " Demo ",
	username: " amina_demo ",
	email: " AMINA@EXAMPLE.ORG ",
	password: "Correct-Horse-1",
	role: "user",
	locale: "bs",
	termsAccepted: true,
	termsVersion: " 1 ",
};

describe("registration contract", () => {
	it("normalizes public fields and strips unknown privileged fields", () => {
		expect(
			registerBodySchema.parse({
				...validBody,
				status: "active",
				emailVerified: true,
				isDeactivated: false,
				admin: true,
			}),
		).toEqual({
			firstName: "Amina",
			lastName: "Demo",
			username: "amina_demo",
			email: "amina@example.org",
			password: "Correct-Horse-1",
			role: "user",
			locale: "bs",
			termsAccepted: true,
			termsVersion: "1",
		});
	});

	it.each([
		{ termsAccepted: false },
		{ termsAccepted: undefined },
		{ role: "admin" },
		{ role: "moderator" },
		{ role: "alumni" },
		{ role: "eif" },
		{ email: "bad-email" },
		{ username: "ab" },
		{ firstName: "x".repeat(51) },
		{ locale: "fr" },
		{ password: "weak" },
	])("rejects invalid registration fields: %o", (change) => {
		expect(
			registerBodySchema.safeParse({ ...validBody, ...change }).success,
		).toBe(false);
	});
});
