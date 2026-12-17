# Redis key layout

Redis has no schema to deploy. There are no tables or migrations; keys are created
on first write. This file is the contract the runtime code in `../src/lib/session-store.ts` follows.
The neighboring `session-store.ts` is a legacy reference, not the runtime implementation.

## Keys

| Key                      | Type | TTL                            | Purpose                                 |
| ------------------------ | ---- | ------------------------------ | --------------------------------------- |
| `sess:<sha256(token)>`   | hash | 7 or 30 days; capped by absExp | One session                             |
| `user_sessions:<userId>` | zset | longest session lifetime       | Index of a user's sessions for revoking |

### `sess:<sha256(token)>` (hash)

The cookie holds the raw 32 random bytes (base64url). Redis only ever sees the
SHA-256 hex of it, so a Redis dump can't be used to hijack sessions.

| Field       | Example           | Notes                                    |
| ----------- | ----------------- | ---------------------------------------- |
| `userId`    | `0192f0c2-...`    | uuid from `users.id`                     |
| `createdAt` | `1765411200`      | unix seconds                             |
| `absExp`    | `1768003200`      | unix seconds, hard cap, never extended   |
| `ttlS`      | `604800`          | 7 days normally; 30 days with rememberMe |
| `authHash`  | SHA-256 hex       | hash of the separate access cookie       |
| `authExp`   | unix seconds      | access cookie expires after 30 minutes   |
| `ip`        | `203.0.113.7`     | optional, for the devices list           |
| `ua`        | `Mozilla/5.0 ...` | optional, for the devices list           |

TTL is capped by `absExp`: 7 days normally or 30 days with `rememberMe`.
Validation refreshes the TTL without extending that hard cap. The `auth_token`
cookie is rotated after 30 minutes (or when missing); Redis stores only its hash.

### `user_sessions:<userId>` (sorted set)

- member: the session key hash (the `<sha256>` part)
- score: that session's current expiry, unix seconds

Used for "log out everywhere", password-reset revocation and an active devices list.
Stale members (their `sess:` key already expired) are pruned with
`ZREMRANGEBYSCORE user_sessions:<id> -inf <now>` on every create and list.

## Operations

| Action            | Commands                                                                        |
| ----------------- | ------------------------------------------------------------------------------- |
| Login             | `HSET sess:h ...`, `EXPIRE`, `ZADD user_sessions:u exp h`, prune, `EXPIRE`      |
| Validate          | `HGETALL sess:h`, check `absExp`, `EXPIRE sess:h min(idle, absExp-now)`, `ZADD` |
| Logout            | `DEL sess:h`, `ZREM user_sessions:u h`                                          |
| Logout everywhere | `ZRANGE user_sessions:u 0 -1`, `DEL` each `sess:`, `DEL user_sessions:u`        |
| Devices list      | `ZRANGE user_sessions:u 0 -1`, `HGETALL` each                                   |

Call "logout everywhere" after a password reset or password change.

## Redis settings that matter

- `appendonly yes`: sessions survive a Redis restart (see `redis.conf`).
- `maxmemory-policy noeviction`: Redis never silently drops sessions under memory
  pressure. Session data is tiny, so size `maxmemory` generously.
- Bind to localhost / the Docker network only, and set a password.

## Deploying via Docker

The repository-root Compose is canonical for the full stack (see
`../ai/kudadalje-agent-docs/backend-docker-deployment.md`). PostgreSQL and Redis are not published to
the host by that stack; backend containers use the `postgres` and `redis` DNS names.

From the repository root, after copying and configuring `.env.example`:

```sh
docker compose up --build -d
docker compose exec redis sh -c 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli ping'
```

For Redis-only host-side backend development, keep the independent helper:

```sh
# From the repository root; no backend/redis/.env.example is required.
REDIS_PASSWORD='<strong-password>' docker compose -f backend/redis/docker-compose.yml up -d
```

That helper publishes only `127.0.0.1:6379`. Use a URL-encoded password in
`REDIS_URL=redis://:<encoded-password>@127.0.0.1:6379` for a host-side backend.
It has a separate data volume; do not treat it as the root stack's Redis instance.

Only `backend/src/lib/session-store.ts` defines runtime key names.
