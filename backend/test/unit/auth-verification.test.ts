import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { AuthService } from "../../src/modules/auth/auth.service.js";

const sessions = { create: vi.fn(), revoke: vi.fn() } as never;
const sessionMethods = sessions as unknown as {
	create: ReturnType<typeof vi.fn>;
};
const validToken = "a".repeat(43);

function makeRepository(overrides: Record<string, unknown> = {}) {
	return {
		verifyEmailToken: vi.fn().mockResolvedValue(true),
		findResendCandidate: vi.fn().mockResolvedValue(null),
		createResendToken: vi.fn().mockResolvedValue(null),
		...overrides,
	};
}

describe("email verification service", () => {
	it("hashes a valid token before repository lookup and creates no session", async () => {
		const repo = makeRepository();
		const service = new AuthService(repo as never, sessions);

		await expect(service.verifyEmail({ token: validToken })).resolves.toEqual({
			verified: true,
		});
		expect(repo.verifyEmailToken).toHaveBeenCalledWith(
			createHash("sha256").update(validToken).digest("hex"),
		);
		expect(sessionMethods.create).not.toHaveBeenCalled();
	});

	it.each(["expired", "consumed", "invalidated", "unknown"] as const)(
		"returns the same generic error for %s repository misses",
		async () => {
			const repo = makeRepository({
				verifyEmailToken: vi.fn().mockResolvedValue(false),
			});
			const service = new AuthService(repo as never, sessions);

			await expect(
				service.verifyEmail({ token: validToken }),
			).rejects.toMatchObject({
				statusCode: 400,
				code: "verification_token_invalid_or_expired",
			});
		},
	);

	it("returns the generic invalid-token code for malformed input without lookup", async () => {
		const repo = makeRepository();
		const service = new AuthService(repo as never, sessions);

		await expect(
			service.verifyEmail({ token: "not-a-token" }),
		).rejects.toMatchObject({
			statusCode: 400,
			code: "verification_token_invalid_or_expired",
		});
		expect(repo.verifyEmailToken).not.toHaveBeenCalled();
	});

	it("returns generic resend acceptance when verification is disabled", async () => {
		const repo = makeRepository();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: false,
		});

		await expect(
			service.resendVerification({ email: "amina@example.com" }),
		).resolves.toEqual({ accepted: true });
		expect(repo.findResendCandidate).not.toHaveBeenCalled();
	});

	it("normalizes email and accepts eligible resend without exposing mail failure", async () => {
		const repo = makeRepository({
			findResendCandidate: vi.fn().mockResolvedValue({
				id: "user-id",
				email: "amina@example.com",
				locale: "en",
				status: "pending",
				emailVerified: false,
				isDeactivated: false,
			}),
			createResendToken: vi.fn().mockResolvedValue("b".repeat(43)),
		});
		const sendVerificationEmail = vi
			.fn()
			.mockRejectedValue(new Error("private"));
		const logMailFailure = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			publicUrl: "https://app.example.test",
			sendVerificationEmail,
			logMailFailure,
		});

		await expect(
			service.resendVerification({ email: " AMINA@EXAMPLE.COM " }),
		).resolves.toEqual({ accepted: true });
		expect(repo.findResendCandidate).toHaveBeenCalledWith("amina@example.com");
		expect(repo.createResendToken).toHaveBeenCalledWith("user-id");
		expect(sendVerificationEmail).toHaveBeenCalledWith(
			expect.objectContaining({
				locale: "en",
				verificationUrl: `https://app.example.test/en/signup/verification?token=${"b".repeat(43)}`,
			}),
		);
		expect(logMailFailure).toHaveBeenCalledOnce();
	});

	it.each([
		["unknown", null],
		[
			"active",
			{
				id: "user-id",
				status: "active",
				emailVerified: false,
				isDeactivated: false,
			},
		],
		[
			"verified",
			{
				id: "user-id",
				status: "pending",
				emailVerified: true,
				isDeactivated: false,
			},
		],
		[
			"suspended",
			{
				id: "user-id",
				status: "suspended",
				emailVerified: false,
				isDeactivated: false,
			},
		],
		[
			"deactivated",
			{
				id: "user-id",
				status: "pending",
				emailVerified: false,
				isDeactivated: true,
			},
		],
	] as const)(
		"accepts resend generically for %s accounts",
		async (_state, candidate) => {
			const repo = makeRepository({
				findResendCandidate: vi.fn().mockResolvedValue(candidate),
			});
			const sendVerificationEmail = vi.fn();
			const service = new AuthService(repo as never, sessions, {
				verificationEnabled: true,
				publicUrl: "https://app.example.test",
				sendVerificationEmail,
			});

			await expect(
				service.resendVerification({ email: "amina@example.com" }),
			).resolves.toEqual({ accepted: true });
			expect(repo.createResendToken).not.toHaveBeenCalled();
			expect(sendVerificationEmail).not.toHaveBeenCalled();
		},
	);

	it("accepts cooldown resend without creating a token or sending mail", async () => {
		const repo = makeRepository({
			findResendCandidate: vi.fn().mockResolvedValue({
				id: "user-id",
				status: "pending",
				emailVerified: false,
				isDeactivated: false,
			}),
			createResendToken: vi.fn().mockResolvedValue(null),
		});
		const sendVerificationEmail = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			publicUrl: "https://app.example.test",
			sendVerificationEmail,
		});

		await expect(
			service.resendVerification({ email: "amina@example.com" }),
		).resolves.toEqual({ accepted: true });
		expect(repo.createResendToken).toHaveBeenCalledOnce();
		expect(sendVerificationEmail).not.toHaveBeenCalled();
	});

	it("does not create or send a token for ineligible accounts", async () => {
		const repo = makeRepository({
			findResendCandidate: vi.fn().mockResolvedValue({
				id: "user-id",
				status: "active",
				emailVerified: true,
				isDeactivated: false,
			}),
		});
		const sendVerificationEmail = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			publicUrl: "https://app.example.test",
			sendVerificationEmail,
		});

		await expect(
			service.resendVerification({ email: "amina@example.com" }),
		).resolves.toEqual({ accepted: true });
		expect(repo.createResendToken).not.toHaveBeenCalled();
		expect(sendVerificationEmail).not.toHaveBeenCalled();
	});
});
