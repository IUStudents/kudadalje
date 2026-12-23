import { describe, expect, it, vi } from "vitest";
import { SessionStore } from "../../src/lib/session-store.js";

const userId = "00000000-0000-4000-8000-000000000001";

describe("session store settings reads", () => {
	it("prunes expired entries, skips revoked hashes, and bounds active sessions", async () => {
		const redis = {
			zremrangebyscore: vi.fn().mockResolvedValue(1),
			zrange: vi.fn().mockResolvedValue(["active-hash", "revoked-hash"]),
			hgetall: vi.fn().mockImplementation(async (key: string) =>
				key.endsWith("active-hash")
					? {
							userId,
							createdAt: "1700000000",
							lastActivityAt: "1700000100",
							absExp: "1800000000",
							ttlS: "3600",
							ip: "127.0.0.1",
							ua: "Firefox on Linux",
						}
					: {},
			),
		};
		const store = new SessionStore(redis as never);

		const sessions = await store.list(userId, 10);

		expect(redis.zremrangebyscore).toHaveBeenCalledWith(
			`user_sessions:${userId}`,
			"-inf",
			expect.any(Number),
		);
		expect(redis.zrange).toHaveBeenCalledWith(`user_sessions:${userId}`, 0, 9);
		expect(sessions).toEqual([
			{
				id: "active-hash",
				userId,
				createdAt: 1700000000,
				lastActivityAt: 1700000100,
				absExp: 1800000000,
				ttlS: 3600,
				ip: "127.0.0.1",
				ua: "Firefox on Linux",
			},
		]);
	});

	it("requires the owner for revoke-one and supports revoke-all policies", async () => {
		const multi = {
			del: vi.fn().mockReturnThis(),
			zrem: vi.fn().mockReturnThis(),
			exec: vi.fn().mockResolvedValue([]),
		};
		const redis = {
			hget: vi.fn().mockResolvedValue(userId),
			multi: vi.fn(() => multi),
			zrange: vi.fn().mockResolvedValue(["keep-hash", "other-hash"]),
		};
		const store = new SessionStore(redis as never);

		await expect(store.revokeById(userId, "other-hash")).resolves.toBe(true);
		await expect(store.revokeById("other-user", "other-hash")).resolves.toBe(
			false,
		);
		await expect(store.revokeAllExcept(userId, "keep-hash")).resolves.toBe(1);
		await expect(store.revokeAllForUser(userId)).resolves.toBe(2);
		expect(multi.del).toHaveBeenCalled();
		expect(multi.zrem).toHaveBeenCalled();
	});
});
