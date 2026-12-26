# 07 · Cloudflare staging proof and release handoff

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** Phases 1–6 passed, Phase 7 explicitly approved. Obtain separate environment-owner approval for staging data, deployments, zone configuration and real purge requests. **End:** reproducible, sanitized evidence or an explicit blocked result. **Production rollout is not authorized by this plan.**

## Prepare a reversible staging configuration

- [x] **`backend/ai/kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md` (new in this phase)** — record the approved public host, rule names, precedence, non-secret environment variable names, flag defaults, previous configuration, rollback owner and evidence. No credentials or personal data. No inferred infrastructure file edits. If rules are managed in code, ask for the exact configuration path and approval before editing it.
- [x] **`backend/ai/blueprint.md`, `frontend/ai/blueprint.md`, `frontend/ai/ForumReplies.md`, `frontend/ai/ForumVoting.md`** — update only the now-verified endpoint, SSR, viewer-state, reply-deletion and release notes. Keep existing private APIs distinguished from the new public content projections. Do not claim production readiness from local tests.
- [ ] Confirm Phase 5 migrations, worker health, purge permissions and alerts, matching SSR/browser/purge origin, trusted API routing, Fastify `trustProxy`/rate-limit behavior behind Caddy, and staging fixtures. Check SSR actually traverses Cloudflare rather than a private backend alias, and verify Cloudflare WAF, Bot Fight Mode or Staging Access does not return `403` to Node (`undici`) SSR fetches from the VPS IP. Start with cache flags disabled. Capture the baseline. Use a disposable published test university and fictional submissions; no production comments.
- [ ] Configure **eligible for cache** only on the four source-plan URL shapes on the intended host. On Cloudflare Free/Pro plans, `matches` regex and Custom Cache Keys are unavailable—write the four Cache Rules using `eq`, `starts_with`, `ends_with` and `http.request.uri.query in {"locale=bs" "locale=en"}` (catalog) or `http.request.uri.query eq ""` (forum), relying on Cloudflare's Standard query-string cache key (which retains `?locale=` and does not vary by `Cookie`). Do not let a method condition prevent matching Cloudflare's purge handling. Only public GET/HEAD responses may be stored. Bypass HTML, redirects, errors, auth, state, existing private forum routes, writes and all other API paths. Never enable general `/api/*` caching.
- [ ] Set **Edge TTL** to *"Use cache-control header if present, bypass cache if not"* and **Browser TTL** to *"Respect origin TTL"*, so `s-maxage=2592000`, `max-age` and `private, no-store` are honored. Verify host Caddy does not override `Cache-Control` or add `Vary: Cookie`/`Origin`, and check higher-precedence rules, Browser Cache TTL overrides, Workers, CORS/Origin variation and cache normalization. Do not raise browser TTLs or serve stale deleted text via a stale-response policy. Validate disabled behavior before enabling the catalog and forum gates separately in staging. If an exact URL cannot purge all representations, correct the key/rule rather than purging a prefix.

## Collect evidence, not just a successful purge API response

Use one location/edge where possible and ordinary GETs with no cache-busting headers or query suffixes. Distinguish a browser memory/disk hit from a Cloudflare HIT. For each case record timestamp, method, URL, status, body ID/revision digest, `Cache-Control`, `CF-Cache-Status`, `Age` when present, edge location, sanitized purge target and origin request/query delta. Correlate public content reads separately from private state. Use a fresh HTTP client for edge probes and a normal browser for browser TTL behavior. Do not run sleep/poll loops.

1. **Catalog.** Cold and warm `D(bs)`, `D(en)` and both details with deliberately different names. Expect MISS then HIT per key, no language bleed with opposing cookies, browser maximum 60s and shared TTL 2,592,000s. Verify raw HTML has DB names, a DB-only university, correct title and faculty programs. One detail GET, no tab GETs. Check disabled, invalid, missing-locale legacy and 404 responses never become shared hits.
2. **Discussion.** Warm `F(U)`, `F(V)`, `R(A)` and `R(B)` where A and B belong to U. Verify browser maximum 15s, shared TTL 2,592,000s, identical public text across locales/viewers and no `Set-Cookie`. Check private overlays remain uncached with correct votes. Prime all comparison keys before each operation below.
3. **Mutation matrix.** Observe the first consumer after purge (it may be the writer's refresh). Require one cold read returning new DB content for the changed key, followed by a HIT. Other warm keys must still HIT with no new public-content query. Confirm the actual purge request contains only the expected URL. An unexpected MISS needs investigation, not an automatic pass.

| Action | Expected cold key | Still HIT | Additional assertion |
| --- | --- | --- | --- |
| Add question C to U | `F(U)` | `R(A)`, `R(B)`, `F(V)`, catalog | C appears exactly once |
| Add direct and then nested replies to A (test separately) | `R(A)` each time | `F(U)`, `R(B)`, `F(V)`, catalog | Correct parent, count and focus |
| Delete one reply in A | `R(A)` | `F(U)`, `R(B)`, `F(V)`, catalog | Body gone; visible descendants remain |
| Author-delete A with replies | `F(U)` | `R(A)`, `R(B)`, `F(V)`, catalog | Text and attribution gone; live closed notice, replies readable |
| Remove A's final reply | `R(A)` evicted; subsequent 404 is no-store | `F(U)`, `R(B)`, `F(V)`, catalog | Notice disappears without purging `F(U)` |
| Author-delete C with no replies | `F(U)` | `R(B)`, `F(V)`, catalog | No closed notice (if `R(C)` was previously warmed as `[]`, it remains cached as `[]` until expiry; no content leak) |
| Reject unauthorized write, rollback, vote or report without visibility change | None | All applicable warm content | Private changes only; zero purge requests |

4. **Browser and recovery.** Verify the writer sees the change despite a fresh local copy. Check another browser within and after the remaining local TTL on a new read; existing open pages do not update spontaneously. Rehearse delivery failure in isolation, pending-state UI, durable retry, bounded recovery and a concurrent read/write race. A deleted body must not reappear after recovery. Test moderation hiding a thread, blocked access, both languages, 360px, keyboard, direct links and no cross-session leakage.
5. **Catalog maintenance.** Document who purges `D(bs)`, `D(en)` and affected detail locales on publication, translation, slug or visibility changes. Include old and new keys on rename, and affected discussion keys on withdrawal. Enumerate impacted roots before removal. Never wait a month for withdrawn content to expire. If no reliable maintenance procedure exists, leave caching disabled.

## Exit or rollback

- [ ] If evidence fails, disable the relevant edge eligibility rule and origin gate, bypass existing cached entries, and purge only affected known URLs with approval. Keep the delivery queue for recovery. Continue uncached origin service; never revert to demo records, blanket zone purges or destructive database resets. Verify the bypass and document follow-up.
- [ ] Attach the source-plan check results for the exact staged revision. If code changed, obtain approval to reopen its owning phase and rerun its checks. Record blocked tests rather than simulating live HIT/purge proof. Update both current-branch trackers with Sarajevo timestamps.

**STOP:** Return the evidence matrix, outstanding risks and rollback status. No further phase, production deployment, commit or push is authorized.

## Phase 7 execution report · 26 December 2026 (`BLOCKED — NOT VERIFIED ON LIVE STAGING`)

### Completed in repository (no infrastructure or application code modified)

- Authored [edge-runbook.md](edge-runbook.md) with approved staging host (`https://staging.kudadalje.info`), Free/Pro Cloudflare Cache Rules and precedence, non-secret env vars & default-off flags, pre-staging code/infra audit, 5-part staging evidence matrix, catalog maintenance/withdrawal exact-URL purge procedure, permanent-failure escalation, and rollback steps.
- Updated `backend/ai/blueprint.md`, `frontend/ai/blueprint.md`, `frontend/ai/ForumReplies.md`, and `frontend/ai/ForumVoting.md` for Phases 1–6 verified behavior while keeping private APIs separated from public projections and without claiming production readiness.

### Checks on exact revision (`fb4d869` + working tree)

- `backend`: `npm run typecheck` (exit 0), `npm run build` (exit 0), `npm test -- test/unit` (19/19 files, 176/176 tests passed, exit 0).
- `frontend`: `npx @biomejs/biome ci .` (233 files, exit 0), `npm run check` (exit 0), `npm run build` (exit 0).
- Production header audit (`@fastify/cors` with `origin: false`): verified zero `Vary: Origin`, zero `Vary: Cookie`, and `Cache-Control` preservation; verified `staging.caddy` does not override `Cache-Control` or add `Vary: Cookie`/`Origin`.

### Blocked live-staging checks & required inputs / approvals

Phase 7 is **NOT PASSED** because live staging/Cloudflare verification is blocked on:
1. **Separate environment-owner approval** for staging deployment, disposable staging fixtures, Cloudflare zone Cache Rules creation, and live single-file purge requests (plus assigned rollback owner and catalog maintenance owner).
2. **Pre-staging code blocker — Fastify `trustProxy`:** `backend/src/app.ts` does not configure `trustProxy`. Behind host Caddy (`127.0.0.1`), all staging requests share one `@fastify/rate-limit` bucket (`127.0.0.1`). Needs explicit approval to reopen the owning backend phase and update `backend/src/app.ts`.
3. **Staging VPS `.env` provisioning:** `docker-compose.yml` defaults frontend `PUBLIC_API_ORIGIN` to `http://caddy` (absent on host-Caddy staging) and `_deploy.yml` does not set `PUBLIC_API_ORIGIN`, `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_CACHE_PURGE_TOKEN`, `PUBLIC_CATALOG_CACHE_ENABLED`, or `PUBLIC_FORUM_CACHE_ENABLED`.
4. **Live edge probes (Groups 1–4 in `edge-runbook.md`):** Staging baseline (`false`/`false`), SSR Cloudflare traversal (no WAF/Bot/Access `403`), Catalog `MISS`/`HIT`, Discussion `MISS`/`HIT`, 7-row Mutation Matrix, Browser TTL/recovery, and feed payload size measurement remain unexecuted (never simulated).
5. **Rollback status:** No live staging or Cloudflare changes were made; both cache gates remain default-off (`false`).
