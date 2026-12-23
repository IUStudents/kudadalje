import { describe, expect, it } from "vitest";
import {
	settingsAccountPatchBodySchema,
	settingsNotificationsPatchBodySchema,
	settingsProfilePatchBodySchema,
	settingsSecurityResponseSchema,
} from "../../src/contracts/users.js";

describe("settings contracts", () => {
	it("rejects empty and duplicate profile links", () => {
		expect(
			settingsProfilePatchBodySchema.safeParse({
				links: [{ position: 0, serviceKey: "github", href: "" }],
			}).success,
		).toBe(false);

		expect(
			settingsProfilePatchBodySchema.safeParse({
				links: [
					{
						position: 0,
						serviceKey: "github",
						href: "https://github.com/example",
					},
					{
						position: 0,
						serviceKey: "linkedin",
						href: "https://linkedin.com/in/example",
					},
				],
			}).success,
		).toBe(false);
	});

	it("requires a supported IANA timezone and locale", () => {
		expect(
			settingsProfilePatchBodySchema.safeParse({ timeZone: "Mars/Olympus" })
				.success,
		).toBe(false);
		expect(
			settingsProfilePatchBodySchema.safeParse({ locale: "de" }).success,
		).toBe(false);
	});

	it("rejects malformed notification times before persistence", () => {
		expect(
			settingsNotificationsPatchBodySchema.safeParse({ from: "9:00" }).success,
		).toBe(false);
		expect(
			settingsNotificationsPatchBodySchema.safeParse({ until: "24:00" })
				.success,
		).toBe(false);
	});

	it("strips forbidden account fields and normalizes a requested email", () => {
		const result = settingsAccountPatchBodySchema.parse({
			requestedEmail: "  NEW@EXAMPLE.COM ",
			passwordHash: "do-not-accept",
			username: "do-not-accept",
		});

		expect(result).toEqual({ requestedEmail: "new@example.com" });
	});

	it("does not expose raw session credentials through the response contract", () => {
		const result = settingsSecurityResponseSchema.parse({
			sessions: [
				{
					id: "public-session-id-123",
					device: "Chrome on Windows",
					location: null,
					lastActivityAt: "2026-12-23T16:00:00.000Z",
					createdAt: "2026-12-23T15:00:00.000Z",
					current: true,
					rawToken: "never-return-this",
				},
			],
			recentLoginEvents: [],
			twoFactor: {
				available: false,
				status: "unavailable",
				enabled: false,
			},
			canRevokeAll: true,
		});

		expect(result.sessions[0]).not.toHaveProperty("rawToken");
	});
});
