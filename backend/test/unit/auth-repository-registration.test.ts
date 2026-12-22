import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RegisterBody } from "../../src/contracts/auth.js";
import { Prisma } from "../../src/generated/prisma/client.js";
import { AuthRepository } from "../../src/modules/auth/auth.repository.js";

const hashPassword = vi.hoisted(() => vi.fn());

vi.mock("../../src/lib/password.js", () => ({ hashPassword }));

const body: RegisterBody = {
	firstName: "Amina",
	lastName: "Demo",
	username: "amina_demo",
	email: "amina@example.com",
	password: "Correct-Horse-1",
	role: "user",
	locale: "bs",
	termsAccepted: true,
	termsVersion: "1",
};

function uniqueConflict(target: string[]) {
	return new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
		code: "P2002",
		clientVersion: "test",
		meta: { target },
	});
}

beforeEach(() => {
	hashPassword.mockReset().mockResolvedValue("password-hash");
});

describe("registration repository transaction", () => {
	it("propagates a transactional write failure without committing registration writes", async () => {
		const writes: string[] = [];
		let transactionCommitted = false;
		const tx = {
			user: {
				create: vi.fn().mockImplementation(async () => {
					writes.push("user");
					return { id: "user-id" };
				}),
			},
			emailVerificationToken: {
				create: vi.fn().mockImplementation(async () => {
					writes.push("token");
					return {};
				}),
			},
			loginEvent: {
				create: vi.fn().mockRejectedValue(new Error("event write failed")),
			},
		};
		const prisma = {
			$transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => {
				try {
					const result = await callback(tx);
					transactionCommitted = true;
					return result;
				} catch (error) {
					writes.length = 0;
					throw error;
				}
			}),
		};
		const repository = new AuthRepository(prisma as never);

		await expect(
			repository.createRegister(body, true, {}),
		).rejects.toMatchObject({
			statusCode: 500,
		});
		expect(tx.user.create).toHaveBeenCalledOnce();
		expect(tx.emailVerificationToken.create).toHaveBeenCalledOnce();
		expect(tx.loginEvent.create).toHaveBeenCalledOnce();
		expect(transactionCommitted).toBe(false);
		expect(writes).toEqual([]);
	});

	it.each([
		["email", ["email"], "email_already_registered"],
		["username", ["username"], "username_already_registered"],
	] as const)(
		"maps a raced unique %s conflict to a stable field error",
		async (_name, target, code) => {
			const tx = {
				user: {
					create: vi.fn().mockRejectedValue(uniqueConflict([...target])),
				},
				emailVerificationToken: { create: vi.fn() },
				loginEvent: { create: vi.fn() },
			};
			const prisma = {
				$transaction: vi.fn((callback: (client: typeof tx) => unknown) =>
					callback(tx),
				),
			};
			const repository = new AuthRepository(prisma as never);

			await expect(
				repository.createRegister(body, true, {}),
			).rejects.toMatchObject({
				statusCode: 409,
				code,
				details: { field: _name },
			});
			expect(tx.user.create).toHaveBeenCalledOnce();
			expect(tx.emailVerificationToken.create).not.toHaveBeenCalled();
			expect(tx.loginEvent.create).not.toHaveBeenCalled();
		},
	);
});
