import { afterEach, describe, expect, it, vi } from "vitest";
import { resendVerification, verifyEmail } from "../src/lib/api";

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("verification API client", () => {
	it("posts the exact token body with credentials and no-store caching", async () => {
		const fetch = vi
			.fn()
			.mockResolvedValue(
				new Response(JSON.stringify({ verified: true }), { status: 200 }),
			);
		vi.stubGlobal("fetch", fetch);

		await expect(verifyEmail("opaque-token")).resolves.toEqual({
			verified: true,
		});
		expect(fetch).toHaveBeenCalledWith(
			"/api/auth/verify-email",
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({ token: "opaque-token" }),
				credentials: "include",
				cache: "no-store",
			}),
		);
	});

	it("posts the exact resend body with credentials and no-store caching", async () => {
		const fetch = vi
			.fn()
			.mockResolvedValue(
				new Response(JSON.stringify({ accepted: true }), { status: 202 }),
			);
		vi.stubGlobal("fetch", fetch);

		await expect(resendVerification("amina@example.com")).resolves.toEqual({
			accepted: true,
		});
		expect(fetch).toHaveBeenCalledWith(
			"/api/auth/resend-verification",
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({ email: "amina@example.com" }),
				credentials: "include",
				cache: "no-store",
			}),
		);
	});

	it("preserves stable backend error code and status", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(
					new Response(
						JSON.stringify({ code: "verification_token_invalid_or_expired" }),
						{ status: 400 },
					),
				),
		);

		await expect(verifyEmail("opaque-token")).rejects.toMatchObject({
			status: 400,
			code: "verification_token_invalid_or_expired",
		});
	});
});
