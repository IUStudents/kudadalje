import { createHash, randomBytes } from "node:crypto";
import type { Redis } from "ioredis";

const DEFAULT_TTL_S = 7 * 24 * 3600;
const REMEMBERED_TTL_S = 30 * 24 * 3600;
export const AUTH_TOKEN_TTL_S = 30 * 60;

// The only place that knows key names. See redis-schema.md.
const sessKey = (hash: string) => `sess:${hash}`;
const userKey = (userId: string) => `user_sessions:${userId}`;

const now = () => Math.floor(Date.now() / 1000);
const hashToken = (token: string) =>
	createHash("sha256").update(token).digest("hex");

export interface SessionData {
	id: string;
	userId: string;
	createdAt: number;
	lastActivityAt: number;
	absExp: number;
	ttlS: number;
	authToken?: string | undefined;
	ip?: string | undefined;
	ua?: string | undefined;
}

export class SessionStore {
	constructor(private redis: Redis) {}

	/** Create a session. Returns the raw token to put in the cookie. */
	async create(
		userId: string,
		meta: { ip?: string; ua?: string } = {},
		rememberMe = false,
	): Promise<{ token: string; authToken: string; maxAgeS: number }> {
		const token = randomBytes(32).toString("base64url");
		const authToken = randomBytes(32).toString("base64url");
		const hash = hashToken(token);
		const t = now();
		const ttlS = rememberMe ? REMEMBERED_TTL_S : DEFAULT_TTL_S;
		const absExp = t + ttlS;
		const exp = t + ttlS;

		await this.redis
			.multi()
			.hset(sessKey(hash), {
				userId,
				createdAt: t,
				lastActivityAt: t,
				absExp,
				ip: meta.ip ?? "",
				ua: meta.ua ?? "",
				ttlS,
				authHash: hashToken(authToken),
				authExp: t + AUTH_TOKEN_TTL_S,
			})
			.expire(sessKey(hash), ttlS)
			.zadd(userKey(userId), exp, hash)
			.zremrangebyscore(userKey(userId), "-inf", t) // prune stale members
			.expire(userKey(userId), ttlS)
			.exec();

		return { token, authToken, maxAgeS: ttlS };
	}

	/** Validate refresh and access credentials, rotating the access token when needed. */
	async get(token: string, authToken?: string): Promise<SessionData | null> {
		const hash = hashToken(token);
		const raw = await this.redis.hgetall(sessKey(hash));
		if (!raw.userId) return null;

		const absExp = Number(raw.absExp);
		const t = now();
		if (t >= absExp) {
			await this.revoke(token);
			return null;
		}

		if (authToken && raw.authHash !== hashToken(authToken)) return null;
		const ttl = Math.min(Number(raw.ttlS), absExp - t);
		let renewedAuthToken: string | undefined;
		if (!authToken || t >= Number(raw.authExp)) {
			renewedAuthToken = randomBytes(32).toString("base64url");
			await this.redis.hset(sessKey(hash), {
				authHash: hashToken(renewedAuthToken),
				authExp: t + AUTH_TOKEN_TTL_S,
			});
		}
		await this.redis
			.multi()
			.hset(sessKey(hash), { lastActivityAt: t })
			.expire(sessKey(hash), ttl)
			.zadd(userKey(raw.userId), t + ttl, hash)
			.expire(userKey(raw.userId), ttl)
			.exec();

		return {
			id: hash,
			userId: raw.userId,
			createdAt: Number(raw.createdAt),
			lastActivityAt: Number(raw.lastActivityAt || raw.createdAt),
			absExp,
			ttlS: Number(raw.ttlS),
			authToken: renewedAuthToken ?? authToken,
			ip: raw.ip || undefined,
			ua: raw.ua || undefined,
		};
	}

	/** Log out one session. */
	async revoke(token: string): Promise<void> {
		const hash = hashToken(token);
		await this.revokeByHash(hash);
	}

	/** Revoke a hashed session identity after verifying its owner. */
	async revokeById(userId: string, sessionId: string): Promise<boolean> {
		const storedUserId = await this.redis.hget(sessKey(sessionId), "userId");
		if (storedUserId !== userId) return false;
		await this.revokeByHash(sessionId, userId);
		return true;
	}

	private async revokeByHash(
		hash: string,
		expectedUserId?: string,
	): Promise<void> {
		const userId = await this.redis.hget(sessKey(hash), "userId");
		if (expectedUserId && userId !== expectedUserId) return;
		const m = this.redis.multi().del(sessKey(hash));
		if (userId) m.zrem(userKey(userId), hash);
		await m.exec();
	}

	/** Log out everywhere. Call after password reset/change. */
	async revokeAllForUser(userId: string): Promise<number> {
		const hashes = await this.redis.zrange(userKey(userId), 0, -1);
		const m = this.redis.multi();
		for (const h of hashes) m.del(sessKey(h));
		m.del(userKey(userId));
		await m.exec();
		return hashes.length;
	}

	/** Revoke every session except the supplied hashed current-session identity. */
	async revokeAllExcept(
		userId: string,
		keepSessionId: string,
	): Promise<number> {
		const hashes = await this.redis.zrange(userKey(userId), 0, -1);
		const revoked = hashes.filter((hash) => hash !== keepSessionId);
		const m = this.redis.multi();
		for (const hash of revoked) {
			m.del(sessKey(hash));
			m.zrem(userKey(userId), hash);
		}
		await m.exec();
		return revoked.length;
	}

	/** Active devices list. Current session can be flagged by the caller. */
	async list(userId: string, limit = 50): Promise<SessionData[]> {
		await this.redis.zremrangebyscore(userKey(userId), "-inf", now());
		const hashes = await this.redis.zrange(
			userKey(userId),
			0,
			Math.max(0, limit - 1),
		);
		const out: SessionData[] = [];
		for (const h of hashes) {
			const raw = await this.redis.hgetall(sessKey(h));
			if (!raw.userId) continue;
			out.push({
				id: h,
				userId: raw.userId,
				createdAt: Number(raw.createdAt),
				lastActivityAt: Number(raw.lastActivityAt || raw.createdAt),
				absExp: Number(raw.absExp),
				ttlS: Number(raw.ttlS),
				ip: raw.ip || undefined,
				ua: raw.ua || undefined,
			});
		}
		return out;
	}
}

/*
 * Fastify wiring (sketch):
 *
 *   import cookie from "@fastify/cookie";
 *   import Redis from "ioredis";
 *
 *   const redis = new Redis(process.env.REDIS_URL!);
 *   const sessions = new SessionStore(redis);
 *   app.register(cookie);
 *
 *   // login
 *   const { token, maxAgeS } = await sessions.create(user.id, { ip: req.ip, ua: req.headers["user-agent"] });
 *   reply.setCookie("sid", token, {
 *     httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: maxAgeS,
 *   });
 *
 *   // auth hook
 *   app.addHook("preHandler", async (req) => {
 *     const token = req.cookies.sid;
 *     req.session = token ? await sessions.get(token) : null;
 *   });
 *
 * Always create a fresh session on login (prevents fixation), and call
 * sessions.revokeAllForUser(userId) after a password reset or change.
 */
