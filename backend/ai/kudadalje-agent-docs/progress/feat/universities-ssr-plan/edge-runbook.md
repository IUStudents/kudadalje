# Cloudflare Staging Edge Runbook — University Catalog & Discussions

**Status:** Prepared on branch `feat/uni-full-api` (26 December 2026). **Live staging configuration, real purge tests, and production rollout are NOT authorized or executed yet.** Separate environment-owner approval is required before touching staging data, deployments, Cloudflare zone rules, or real purge API calls.

## 1. Scope, Public Host, and Ownership

| Field | Value |
| --- | --- |
| Approved staging public host | `https://staging.kudadalje.info` |
| Production host | `https://kudadalje.info` (**explicitly out of scope / unauthorized**) |
| Canonical SSR, browser, and purge origin | `https://staging.kudadalje.info` (all three must match) |
| Previous Cloudflare rule baseline | No Cache Rules for `/api/catalog/*` or `/api/forum/public/*` (capture exact zone rule export before staging enablement) |
| Rollback owner | *Pending environment-owner assignment before staging enablement* |
| Catalog maintenance / purge owner | *Pending environment-owner assignment before enabling catalog caching* |

No secrets, API tokens, zone IDs, SSH keys, or personal data may be written into this file or repository trackers.

## 2. Non-Secret Environment Variables and Flag Defaults

All cache gates default to `false` in `backend/src/config/env.ts` and `docker-compose.yml`. Enable catalog and forum gates separately in staging only after verifying disabled behavior.

| Service | Variable | Default | Staging requirement |
| --- | --- | --- | --- |
| `backend` | `PUBLIC_CATALOG_CACHE_ENABLED` | `"false"` | Keep `"false"` for baseline; toggle `"true"` first for Catalog proof |
| `backend` | `PUBLIC_FORUM_CACHE_ENABLED` | `"false"` | Keep `"false"` until Catalog proof passes; toggle `"true"` for Discussion proof |
| `backend` | `PUBLIC_API_ORIGIN` | `""` | Set to `https://staging.kudadalje.info` (no trailing slash, path, query, or credentials) |
| `backend` | `CLOUDFLARE_ZONE_ID` | unset | 32-char hex Cloudflare zone ID (required by `loadEnv` when either gate is `"true"`) |
| `backend` | `CLOUDFLARE_CACHE_PURGE_TOKEN` | unset | Server-only API token scoped strictly to `Zone → Cache Purge: Purge` for the target zone; never expose to frontend, responses, or logs |
| `frontend` | `PUBLIC_API_ORIGIN` | `http://caddy` (compose default) | **Must be set to `https://staging.kudadalje.info`** in staging `/opt/kudadalje/.env` so SSR traverses Cloudflare on the same public origin |

## 3. Pre-Staging Code & Infrastructure Audit (Revision `fb4d869` + working tree)

| Check | Status | Evidence / Action Required |
| --- | --- | --- |
| Phase 5 migrations | Ready | `20261226140000_forum_reply_delete` and `20261226140100_forum_cache_purge_outbox` verified on ephemeral PG 18; `deploy-staging.yml` runs `prisma migrate deploy` |
| Outbox worker lifecycle | Ready | `ForumCachePurgeCoordinator` starts in `onListen`, uses `FOR UPDATE SKIP LOCKED` with bounded leases, `.unref()` timers, aborts cleanly in `onClose`, logs sanitized `permanent_purge_failure` and `purge_backlog` alerts |
| `sessionPlugin` / auth bypass on 4 public GETs | Ready | `isPublicCacheRoute` skips Redis session lookup and `Set-Cookie` on all 4 canonical public GET/HEAD routes |
| Origin `Vary` & CORS headers (`NODE_ENV=production`) | Ready | Verified via Fastify inject with `@fastify/cors` (`origin: false`): zero `Vary: Origin`, zero `Vary: Cookie`, zero `Set-Cookie`; `Cache-Control` honors gate flags and falls back to `private, no-store` on non-200 or non-canonical queries |
| Host Caddy (`staging.caddy`) | Ready | Proxies `/api/*` → `127.0.0.1:7001` and `/` → `127.0.0.1:7000` with `encode zstd gzip`; does not override `Cache-Control` or add `Vary: Cookie`/`Origin` |
| **Fastify `trustProxy` behind host Caddy** | Ready | `backend/src/app.ts` sets `trustProxy: ["loopback", "uniquelocal"]`, resolving real client IPs behind host Caddy (`127.0.0.1`) and Docker bridge Caddy while ignoring spoofed leftmost `X-Forwarded-For` hops |
| **Staging `.env` `PUBLIC_API_ORIGIN`** | Ready (workflow bootstrap) | `_deploy.yml` automatically sets `PUBLIC_API_ORIGIN=https://$DOMAIN` on host-Caddy deployments when unset/empty, recreates `frontend`/`backend` if added, and fails fast if cache gates are `"true"` without `https://` origin or Cloudflare credentials |
| **Cloudflare WAF / Bot Fight Mode / Access** | **Verify on staging** | Confirm VPS-originated Node (`undici`) SSR fetches to `https://staging.kudadalje.info/api/catalog/*` do not receive `403` challenges |
| **Staging fixtures** | **Verify on staging** | `deploy-staging.yml` runs `rebuild_database: true` and imports `import-all.sql` (`unsa`, `ius`, `ibu`, `ssst` as `published`). Create disposable published test universities (`U`, `V`) with distinct BS/EN names and fictional comments for acceptance tests; never write test comments to production |
| **Public feed payload size** | **Measure before release** | Measure serialized JSON size of `F(U)` on staging before enabling long-lived caching |

## 4. Cloudflare Cache Rules (Free / Pro Plan Compatible)

Cloudflare Free/Pro plans do not include `matches` regex or Custom Cache Keys. Configure the rules below in **Cloudflare Dashboard → Caching → Cache Rules**, relying on Cloudflare's **Standard** query-string cache key (retains `?locale=` and does not vary by `Cookie`).

**Rule precedence note:** Cloudflare's `http_request_cache_settings` Ruleset Engine evaluates all matching rules top-to-bottom, and **later matching rules override earlier settings**. Place the broad bypass rule **first (Precedence 1)** and the four exact eligible rules **after it (Precedences 2–5)** so no generic bypass rule overwrites the four canonical GETs, while all other `/api/*` and university HTML/redirect paths stay strictly bypassed. Do **not** add an `http.request.method` condition that breaks Cloudflare single-file purge matching; origin emits `private, no-store` on all non-GET/HEAD or error responses.

| Order | Rule Name | Filter Expression | Cache Settings |
| --- | --- | --- | --- |
| 1 | `staging-kd-bypass-api-and-universities-html` | `(http.host eq "staging.kudadalje.info" and (starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/universities") or starts_with(http.request.uri.path, "/en/universities")))` | **Bypass cache** |
| 2 | `staging-kd-cache-catalog-directory` | `(http.host eq "staging.kudadalje.info" and http.request.uri.path eq "/api/catalog/university-directory" and http.request.uri.query in {"locale=bs" "locale=en"})` | **Eligible for cache** · Edge TTL: *Use cache-control header if present, bypass cache if not* · Browser TTL: *Respect origin TTL* · Serve stale: **Off** |
| 3 | `staging-kd-cache-catalog-university-detail` | `(http.host eq "staging.kudadalje.info" and starts_with(http.request.uri.path, "/api/catalog/universities/") and http.request.uri.query in {"locale=bs" "locale=en"})` | **Eligible for cache** · Edge TTL: *Use cache-control header if present, bypass cache if not* · Browser TTL: *Respect origin TTL* · Serve stale: **Off** |
| 4 | `staging-kd-cache-forum-university-questions` | `(http.host eq "staging.kudadalje.info" and starts_with(http.request.uri.path, "/api/forum/public/universities/") and ends_with(http.request.uri.path, "/questions") and http.request.uri.query eq "")` | **Eligible for cache** · Edge TTL: *Use cache-control header if present, bypass cache if not* · Browser TTL: *Respect origin TTL* · Serve stale: **Off** |
| 5 | `staging-kd-cache-forum-question-replies` | `(http.host eq "staging.kudadalje.info" and starts_with(http.request.uri.path, "/api/forum/public/questions/") and ends_with(http.request.uri.path, "/replies") and http.request.uri.query eq "")` | **Eligible for cache** · Edge TTL: *Use cache-control header if present, bypass cache if not* · Browser TTL: *Respect origin TTL* · Serve stale: **Off** |

### Additional Cloudflare Zone Checks Before Enabling

1. **Higher-precedence / later rules:** Confirm no later Cache Rule, legacy Page Rule, Origin Rule, Transform Rule, or Worker alters `Cache-Control`, strips `?locale=`, adds `Vary: Cookie`/`Origin`, or caches `/api/*` or HTML.
2. **Zone Browser Cache TTL:** Set to **Respect Existing Headers** (never override `max-age=60` / `max-age=15` upward).
3. **Always Online / Stale-While-Revalidate / Stale-If-Error:** Ensure disabled for these rules so deleted discussion text cannot be served stale.
4. **URL Normalization:** Confirm Cloudflare does not rewrite canonical slugs or query case in a way that splits the purge URL from the cached URL.
5. **Exact single-file purge verification:** Every automatic purge calls `POST https://api.cloudflare.com/client/v4/zones/{zone_id}/purge_cache` with `{"files":["https://staging.kudadalje.info/api/forum/public/..."]}`. If an exact URL fails to purge all edge representations, fix the rule/key rather than purging a prefix or zone.

## 5. Staged Enablement & Evidence Collection Protocol

Use one edge location (`CF-Ray` colo) where possible, fresh HTTP clients (e.g. `curl -sS -D -`) for edge probes without cache-busting headers/query suffixes, and a normal browser for browser TTL behavior. Never run sleep/poll loops.

For every probe record: **Timestamp (Europe/Sarajevo) · Method · URL · Status · Body ID/Revision Digest · `Cache-Control` · `CF-Cache-Status` · `Age` · Edge Colo (`CF-Ray`) · Sanitized Purge Target · Origin Request/Query Delta**.

### Phase A — Disabled Baseline (`PUBLIC_CATALOG_CACHE_ENABLED=false`, `PUBLIC_FORUM_CACHE_ENABLED=false`)
- Verify SSR `/universities`, `/en/universities`, `/universities/<U>`, `/en/universities/<U>` return `200`, `Cache-Control: private, no-store`, DB names in raw HTML, and Caddy/Cloudflare logs show SSR fetches traversing `https://staging.kudadalje.info` (no `403`, no loopback shortcut).
- Verify all 4 canonical JSON URLs return `Cache-Control: private, no-store` and `CF-Cache-Status: BYPASS` or `DYNAMIC` (never `HIT`).

### Phase B — Catalog Proof (`PUBLIC_CATALOG_CACHE_ENABLED=true`, `PUBLIC_FORUM_CACHE_ENABLED=false`)
1. Probe cold then warm `D(bs)`, `D(en)`, `T(U, bs)`, `T(U, en)` with deliberately different BS/EN names: expect `MISS` then `HIT`, `Cache-Control: public, max-age=60, s-maxage=2592000`, `Age` advancing, zero `Set-Cookie`.
2. Send opposing `Cookie: kd_locale=en` to `D(bs)` / `T(U, bs)` and `kd_locale=bs` to `D(en)` / `T(U, en)`: verify zero language bleed and `HIT`.
3. Verify raw HTML for `/universities` and `/universities/<U>` contains DB names, a DB-only university, correct `<title>`, and faculty programs with 1 detail GET and 0 tab GETs.
4. Probe invalid locale (`?locale=de`), extra query (`?locale=bs&x=1`), missing-locale legacy detail (`/api/catalog/universities/<U>`), and unknown slug `404`: confirm `private, no-store` and never `HIT`.

### Phase C — Discussion & Mutation Matrix (`PUBLIC_FORUM_CACHE_ENABLED=true`)
1. Warm `F(U)`, `F(V)`, `R(A)`, `R(B)` (where `A`, `B` belong to `U`): expect `MISS` then `HIT`, `Cache-Control: public, max-age=15, s-maxage=2592000`, identical public text across locales/viewers, zero `Set-Cookie`.
2. Confirm `POST /api/forum/universities/<U>/discussion-state` returns `Cache-Control: private, no-store`, `CF-Cache-Status: DYNAMIC`/`BYPASS`, and correct per-viewer votes/permissions.
3. Prime all comparison keys to `HIT` before each row, then record first consumer (cold `MISS` with new DB content → subsequent `HIT`) and confirm every "Still HIT" key remains `HIT` with 0 new origin reads:

| # | Action | Expected cold key (1 purge URL) | Must remain `HIT` | Additional assertion | Observed Result |
| --- | --- | --- | --- | --- | --- |
| 1 | Add question `C` to `U` | `F(U)` | `R(A)`, `R(B)`, `F(V)`, catalog | `C` appears once | *Blocked — awaiting staging approval* |
| 2a | Add direct reply to `A` | `R(A)` | `F(U)`, `R(B)`, `F(V)`, catalog | Correct parent, count, focus | *Blocked — awaiting staging approval* |
| 2b | Add nested reply in `A` | `R(A)` | `F(U)`, `R(B)`, `F(V)`, catalog | Correct parent, count, focus | *Blocked — awaiting staging approval* |
| 3 | Delete one reply in `A` | `R(A)` | `F(U)`, `R(B)`, `F(V)`, catalog | Body gone; visible descendants remain | *Blocked — awaiting staging approval* |
| 4 | Author-delete `A` (with replies) | `F(U)` | `R(A)`, `R(B)`, `F(V)`, catalog | Text/attribution gone; live closed notice; replies readable | *Blocked — awaiting staging approval* |
| 5 | Remove `A`'s final reply | `R(A)` evicted; next `404` is `no-store` | `F(U)`, `R(B)`, `F(V)`, catalog | Notice disappears without purging `F(U)` | *Blocked — awaiting staging approval* |
| 6 | Author-delete `C` (no replies) | `F(U)` | `R(B)`, `F(V)`, catalog | No closed notice (`R(C)` if warmed as `[]` stays `[]`, no leak) | *Blocked — awaiting staging approval* |
| 7 | Unauthorized write, rollback, vote, or non-visibility report | None (0 purges) | All applicable warm content | Private changes only; 0 purge requests | *Blocked — awaiting staging approval* |

### Phase D — Browser TTL, Recovery, and UX Matrix
- Writer browser: sees own change immediately despite fresh local copy (`cache: "reload"` on affected key only).
- Second browser: observes cached local copy within remaining 15s on a new read, then fresh content after 15s; already-open pages do not spontaneously reload.
- Failure & recovery (in isolation): rehearse purge delivery failure (`X-Cache-Refresh: pending`), pending UI state, durable outbox retry, bounded recovery, and concurrent read/write race; deleted body must never reappear after recovery.
- Moderation hide on thread: confirm both `F(U)` and `R(Q)` are evicted when replies become inaccessible.
- UX & security: blocked access, BS/EN switching, 360px viewport, keyboard navigation, direct question/reply links, zero cross-session leakage.

## 6. Catalog Maintenance & Operational Purge Procedure

Catalog data is cached for 30 days (`s-maxage=2592000`). Admins can trigger exact-URL single-file purges via `POST /api/catalog/admin/cache-purge` (`action`: `directory_only` | `university_updated` | `university_renamed` | `university_withdrawn`, batched in 30-URL Cloudflare calls with automatic root question ID enumeration on withdrawal). **If no named operator owns invoking this procedure on catalog/SQL updates, keep `PUBLIC_CATALOG_CACHE_ENABLED=false`.** Never use `purge_everything`, and never wait 30 days for withdrawn content to expire.

| Catalog Change | Pre-Change Step | Exact URLs to Purge After Commit (single-file `files` array, max 30/call) |
| --- | --- | --- |
| Publish university `U` or edit translations/faculties/programs of `U` | None | `D(bs)`, `D(en)`, `T(U, bs)`, `T(U, en)` |
| Rename slug `U_old → U_new` | Record `U_old` | `D(bs)`, `D(en)`, `T(U_old, bs)`, `T(U_old, en)`, `T(U_new, bs)`, `T(U_new, en)`, plus `F(U_old)` if discussions exist |
| Withdraw, unpublish, or delete university `U` | **Before** removal, query all impacted root question IDs: `SELECT id FROM questions WHERE university_id = '<U_id>';` | `D(bs)`, `D(en)`, `T(U, bs)`, `T(U, en)`, `F(U)`, and `R(Q_i)` for every enumerated root `Q_i` |

Canonical path templates (all prefixed with `PUBLIC_API_ORIGIN`):
- `D(L)`: `/api/catalog/university-directory?locale=<L>` (`bs`, `en`)
- `T(U, L)`: `/api/catalog/universities/<U>?locale=<L>` (`bs`, `en`)
- `F(U)`: `/api/forum/public/universities/<U>/questions`
- `R(Q)`: `/api/forum/public/questions/<Q>/replies`

### Permanent Purge Failure / Outbox Backlog Escalation

When logs emit `alert: "permanent_purge_failure"` or `alert: "purge_backlog"` (especially involving deleted content):
1. Query `SELECT id, target_kind, target_key, status, attempts, last_http_status, last_error_code, created_at FROM forum_cache_purge_outbox WHERE status IN ('failed', 'pending') ORDER BY created_at ASC;` (contains no post content or credentials).
2. Verify Cloudflare API status and token validity (`Zone → Cache Purge: Purge`).
3. Re-issue exact-URL single-file purge(s) for affected `F(slug)` / `R(questionId)` keys (or reset eligible `failed` rows to `pending` once credentials/upstream recover).
4. Confirm edge returns `MISS` then fresh `HIT` without deleted text.

## 7. Rollback Procedure

If staging evidence fails or unexpected stale/leaked responses appear:
1. **Disable edge caching:** Disable Cloudflare Cache Rules 2–5 (`staging-kd-cache-*`), keeping Rule 1 (`staging-kd-bypass-api-and-universities-html`) active.
2. **Disable origin cache gates:** Set `PUBLIC_CATALOG_CACHE_ENABLED=false` and/or `PUBLIC_FORUM_CACHE_ENABLED=false` in staging `/opt/kudadalje/.env` and restart only the backend (`docker compose --profile prod up -d --no-deps backend`).
3. **Verify bypass:** Probe affected URLs with a fresh HTTP client and confirm `Cache-Control: private, no-store` and `CF-Cache-Status: BYPASS` or `DYNAMIC`.
4. **Targeted eviction (with approval):** Purge only the specific affected canonical URLs via single-file purge. **Never** run a zone-wide `purge_everything`, **never** revert to demo records, and **never** perform a destructive database reset.
5. **Preserve queue & document:** Keep `forum_cache_purge_outbox` intact for inspection/recovery and log root cause + follow-up in the branch tracker.
