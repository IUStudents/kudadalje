import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { AuthRepository } from "../../src/modules/auth/auth.repository.js";

const tokenHash = createHash("sha256").update("a".repeat(43)).digest("hex");
const now = new Date("2026-12-22T15:00:00.000Z");

function transactionalPrisma(tx: Record<string, unknown>) {
	return {
		$transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => {
			try {
				return await callback(tx);
			} catch (error) {
				throw error;
			}
		}),
		user: { findUnique: vi.fn() },
	};
}

describe("email verification repository transaction", () => {
	it("allows one concurrent claim and updates only the winning user", async () => {
		let consumed = false;
		const updateMany = vi.fn(async () => {
			if (consumed) return { count: 0 };
			consumed = true;
			return { count: 1 };
		});
		const userUpdate = vi.fn().mockResolvedValue({ count: 1 });
		const tx = {
			emailVerificationToken: {
				updateMany,
				findUnique: vi.fn().mockResolvedValue({ userId: "user-id" }),
			},
			user: { updateMany: userUpdate },
		};
		const repository = new AuthRepository(transactionalPrisma(tx) as never);

		const results = await Promise.all([
			repository.verifyEmailToken(tokenHash, now),
			repository.verifyEmailToken(tokenHash, now),
		]);

		expect(results.sort()).toEqual([false, true]);
		expect(userUpdate).toHaveBeenCalledTimes(2);
		expect(userUpdate).toHaveBeenNthCalledWith(1, {
			where: { id: "user-id" },
			data: { emailVerified: true },
		});
		expect(userUpdate).toHaveBeenNthCalledWith(2, {
			where: { id: "user-id", status: "pending" },
			data: { status: "active" },
		});
	});

	it("rolls back the token claim when the user update fails", async () => {
		const writes: string[] = [];
		const tx = {
			emailVerificationToken: {
				updateMany: vi.fn().mockImplementation(async () => {
					writes.push("consume");
					return { count: 1 };
				}),
				findUnique: vi.fn().mockResolvedValue({ userId: "missing-user" }),
			},
			user: {
				updateMany: vi.fn().mockImplementation(async () => {
					writes.push("user");
					return { count: 0 };
				}),
			},
		};
		const prisma = {
			$transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => {
				await callback(tx);
			}),
			user: { findUnique: vi.fn() },
		};
		const repository = new AuthRepository(prisma as never);

		await expect(repository.verifyEmailToken(tokenHash, now)).rejects.toThrow(
			"Verification user disappeared",
		);
		expect(writes).toEqual(["consume", "user"]);
		expect(prisma.$transaction).toHaveBeenCalledOnce();
	});

	it.each([
		["suspended", true],
		["deactivated", true],
	] as const)(
		"keeps %s account state while verifying",
		async (_state, verified) => {
			const tx = {
				emailVerificationToken: {
					updateMany: vi.fn().mockResolvedValue({ count: 1 }),
					findUnique: vi.fn().mockResolvedValue({ userId: "user-id" }),
				},
				user: {
					updateMany: vi.fn().mockResolvedValue({ count: 1 }),
				},
			};
			const repository = new AuthRepository(transactionalPrisma(tx) as never);

			expect(await repository.verifyEmailToken(tokenHash, now)).toBe(verified);
			expect(tx.user.updateMany).toHaveBeenNthCalledWith(1, {
				where: { id: "user-id" },
				data: { emailVerified: true },
			});
			expect(tx.user.updateMany).toHaveBeenNthCalledWith(2, {
				where: { id: "user-id", status: "pending" },
				data: { status: "active" },
			});
		},
	);
});

describe("verification resend repository transaction", () => {
	it("does not create a token during cooldown", async () => {
		const tx = {
			user: { updateMany: vi.fn() },
			emailVerificationToken: {
				findFirst: vi.fn().mockResolvedValue({
					createdAt: new Date(now.getTime() - 59_999),
				}),
				updateMany: vi.fn(),
				create: vi.fn(),
			},
		};
		const repository = new AuthRepository(transactionalPrisma(tx) as never);

		expect(await repository.createResendToken("user-id", now)).toBeNull();
		expect(tx.emailVerificationToken.updateMany).not.toHaveBeenCalled();
		expect(tx.emailVerificationToken.create).not.toHaveBeenCalled();
	});

	it("invalidates old tokens and stores only a hash after cooldown", async () => {
		const tx = {
			user: { updateMany: vi.fn() },
			emailVerificationToken: {
				findFirst: vi.fn().mockResolvedValue(null),
				updateMany: vi.fn(),
				create: vi.fn(),
			},
		};
		const repository = new AuthRepository(transactionalPrisma(tx) as never);

		const rawToken = await repository.createResendToken("user-id", now);

		expect(rawToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(tx.emailVerificationToken.updateMany).toHaveBeenCalledWith({
			where: { userId: "user-id", consumedAt: null, invalidatedAt: null },
			data: { invalidatedAt: now },
		});
		expect(tx.emailVerificationToken.create).toHaveBeenCalledWith({
			data: expect.objectContaining({
				userId: "user-id",
				tokenHash: createHash("sha256")
					.update(rawToken ?? "")
					.digest("hex"),
				expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
			}),
		});
	});
});
