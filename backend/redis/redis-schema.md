# Redis key layout

Redis has no schema to deploy. There are no tables or migrations; keys are created
on first write. This file is the contract the code in `session-store.ts` follows.

## Keys

| Key                        | Type   | TTL                          | Purpose                                  |
|----------------------------|--------|------------------------------|------------------------------------------|
| `sess:<sha256(token)>`     | hash   | idle timeout (sliding)       | One session                              |
| `user_sessions:<userId>`   | zset   | longest session lifetime     | Index of a user's sessions for revoking  |

### `sess:<sha256(token)>` (hash)

The cookie holds the raw 32 random bytes (base64url). Redis only ever sees the
SHA-256 hex of it, so a Redis dump can't be used to hijack sessions.

| Field       | Example                  | Notes                                   |
|-------------|--------------------------|-----------------------------------------|
| `userId`    | `0192f0c2-...`           | uuid from `users.id`                    |
| `createdAt` | `1765411200`             | unix seconds                            |
| `absExp`    | `1768003200`             | unix seconds, hard cap, never extended  |
| `ip`        | `203.0.113.7`            | optional, for the devices list          |
| `ua`        | `Mozilla/5.0 ...`        | optional, for the devices list          |

TTL is the idle timeout (default 7 days), refreshed on use but never past `absExp`
(default 30 days).

### `user_sessions:<userId>` (sorted set)

- member: the session key hash (the `<sha256>` part)
- score: that session's current expiry, unix seconds

Used for "log out everywhere", password-reset revocation and an active devices list.
Stale members (their `sess:` key already expired) are pruned with
`ZREMRANGEBYSCORE user_sessions:<id> -inf <now>` on every create and list.

## Operations

| Action               | Commands                                                                      |
|----------------------|-------------------------------------------------------------------------------|
| Login                | `HSET sess:h ...`, `EXPIRE`, `ZADD user_sessions:u exp h`, prune, `EXPIRE`    |
| Validate             | `HGETALL sess:h`, check `absExp`, `EXPIRE sess:h min(idle, absExp-now)`, `ZADD` |
| Logout               | `DEL sess:h`, `ZREM user_sessions:u h`                                        |
| Logout everywhere    | `ZRANGE user_sessions:u 0 -1`, `DEL` each `sess:`, `DEL user_sessions:u`      |
| Devices list         | `ZRANGE user_sessions:u 0 -1`, `HGETALL` each                                 |

Call "logout everywhere" after a password reset or password change.

## Redis settings that matter

- `appendonly yes`: sessions survive a Redis restart (see `redis.conf`).
- `maxmemory-policy noeviction`: Redis never silently drops sessions under memory
  pressure. Session data is tiny, so size `maxmemory` generously.
- Bind to localhost / the Docker network only, and set a password.

## Deploying via Docker

There is nothing to "apply". Start the container and the app creates keys itself:

    cp .env.example .env        # set REDIS_PASSWORD=<long random string>
    docker compose up -d
    docker compose exec redis redis-cli -a "$REDIS_PASSWORD" ping    # PONG

Your Fastify app then connects with `REDIS_URL=redis://:<password>@127.0.0.1:6379`
(or `redis://:<password>@redis:6379` if the app runs in the same compose network).

If you want the layout documented in code, `session-store.ts` is the single place
that knows the key names. Don't build keys anywhere else.
