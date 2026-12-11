import { createHash, randomBytes } from "node:crypto";
import type { Redis } from "ioredis";

const IDLE_TTL_S = 7 * 24 * 3600; // sliding window
const ABSOLUTE_TTL_S = 30 * 24 * 3600; // hard cap

// The only place that knows key names. See redis-schema.md.
const sessKey = (hash: string) => `sess:${hash}`;
const userKey = (userId: string) => `user_sessions:${userId}`;

const now = () => Math.floor(Date.now() / 1000);
const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export interface SessionData {
  userId: string;
  createdAt: number;
  absExp: number;
  ip?: string;
  ua?: string;
}

export class SessionStore {
  constructor(private redis: Redis) {}

  /** Create a session. Returns the raw token to put in the cookie. */
  async create(
    userId: string,
    meta: { ip?: string; ua?: string } = {},
  ): Promise<{ token: string; maxAgeS: number }> {
    const token = randomBytes(32).toString("base64url");
    const hash = hashToken(token);
    const t = now();
    const absExp = t + ABSOLUTE_TTL_S;
    const exp = t + IDLE_TTL_S;

    await this.redis
      .multi()
      .hset(sessKey(hash), {
        userId,
        createdAt: t,
        absExp,
        ip: meta.ip ?? "",
        ua: meta.ua ?? "",
      })
      .expire(sessKey(hash), IDLE_TTL_S)
      .zadd(userKey(userId), exp, hash)
      .zremrangebyscore(userKey(userId), "-inf", t) // prune stale members
      .expire(userKey(userId), ABSOLUTE_TTL_S)
      .exec();

    return { token, maxAgeS: IDLE_TTL_S };
  }

  /** Validate a cookie token. Refreshes the sliding window. Null if invalid. */
  async get(token: string): Promise<SessionData | null> {
    const hash = hashToken(token);
    const raw = await this.redis.hgetall(sessKey(hash));
    if (!raw.userId) return null;

    const absExp = Number(raw.absExp);
    const t = now();
    if (t >= absExp) {
      await this.revoke(token);
      return null;
    }

    const ttl = Math.min(IDLE_TTL_S, absExp - t);
    await this.redis
      .multi()
      .expire(sessKey(hash), ttl)
      .zadd(userKey(raw.userId), t + ttl, hash)
      .exec();

    return {
      userId: raw.userId,
      createdAt: Number(raw.createdAt),
      absExp,
      ip: raw.ip || undefined,
      ua: raw.ua || undefined,
    };
  }

  /** Log out one session. */
  async revoke(token: string): Promise<void> {
    const hash = hashToken(token);
    const userId = await this.redis.hget(sessKey(hash), "userId");
    const m = this.redis.multi().del(sessKey(hash));
    if (userId) m.zrem(userKey(userId), hash);
    await m.exec();
  }

  /** Log out everywhere. Call after password reset/change. */
  async revokeAllForUser(userId: string): Promise<void> {
    const hashes = await this.redis.zrange(userKey(userId), 0, -1);
    const m = this.redis.multi();
    for (const h of hashes) m.del(sessKey(h));
    m.del(userKey(userId));
    await m.exec();
  }

  /** Active devices list. Current session can be flagged by the caller. */
  async list(userId: string): Promise<(SessionData & { id: string })[]> {
    await this.redis.zremrangebyscore(userKey(userId), "-inf", now());
    const hashes = await this.redis.zrange(userKey(userId), 0, -1);
    const out: (SessionData & { id: string })[] = [];
    for (const h of hashes) {
      const raw = await this.redis.hgetall(sessKey(h));
      if (!raw.userId) continue;
      out.push({
        id: h,
        userId: raw.userId,
        createdAt: Number(raw.createdAt),
        absExp: Number(raw.absExp),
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
