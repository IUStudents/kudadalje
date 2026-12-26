# 07 · Cloudflare staging proof and release handoff

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** Phases 1–6 passed, Phase 7 explicitly approved. Obtain separate environment-owner approval for staging data, deployments, zone configuration and real purge requests. **End:** reproducible, sanitized evidence or an explicit blocked result. **Production rollout is not authorized by this plan.**

## Prepare a reversible staging configuration

- [ ] **`backend/ai/kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md` (new in this phase)** — record the approved public host, rule names, precedence, non-secret environment variable names, flag defaults, previous configuration, rollback owner and evidence. No credentials or personal data. No inferred infrastructure file edits. If rules are managed in code, ask for the exact configuration path and approval before editing it.
- [ ] **`backend/ai/blueprint.md`, `frontend/ai/blueprint.md`, `frontend/ai/ForumReplies.md`, `frontend/ai/ForumVoting.md`** — update only the now-verified endpoint, SSR, viewer-state, reply-deletion and release notes. Keep existing private APIs distinguished from the new public content projections. Do not claim production readiness from local tests.
- [ ] Confirm Phase 5 migrations, worker health, purge permissions and alerts, matching SSR/browser/purge origin, trusted API routing and staging fixtures. Check SSR actually traverses Cloudflare rather than a private backend alias. Start with cache flags disabled. Capture the baseline. Use a disposable published test university and fictional submissions; no production comments.
- [ ] Configure **eligible for cache** only on the four source-plan URL shapes on the intended host. Match exact path structures, require canonical `locale=bs` or `locale=en` for catalog and no query for forum, preserve the full key and avoid viewer/cookie/header variants. Do not let a method condition prevent matching Cloudflare's purge handling. Only public GET/HEAD responses may be stored. Bypass HTML, redirects, errors, auth, state, existing private forum routes, writes and all other API paths. Never enable general `/api/*` caching.
- [ ] Respect origin `Cache-Control` for browser and edge, including no-store and `s-maxage`. Check higher-precedence rules, Browser Cache TTL overrides, Workers, custom keys, CORS/Origin variation and cache normalization. Do not raise browser TTLs or serve stale deleted text via a stale-response policy. Validate disabled behavior before enabling the catalog and forum gates separately in staging. If an exact URL cannot purge all representations, correct the key/rule rather than purging a prefix.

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
| Author-delete C with no replies | `F(U)` | `R(B)`, `F(V)`, catalog | No closed notice |
| Reject unauthorized write, rollback, vote or report without visibility change | None | All applicable warm content | Private changes only; zero purge requests |

4. **Browser and recovery.** Verify the writer sees the change despite a fresh local copy. Check another browser within and after the remaining local TTL on a new read; existing open pages do not update spontaneously. Rehearse delivery failure in isolation, pending-state UI, durable retry, bounded recovery and a concurrent read/write race. A deleted body must not reappear after recovery. Test moderation hiding a thread, blocked access, both languages, 360px, keyboard, direct links and no cross-session leakage.
5. **Catalog maintenance.** Document who purges `D(bs)`, `D(en)` and affected detail locales on publication, translation, slug or visibility changes. Include old and new keys on rename, and affected discussion keys on withdrawal. Enumerate impacted roots before removal. Never wait a month for withdrawn content to expire. If no reliable maintenance procedure exists, leave caching disabled.

## Exit or rollback

- [ ] If evidence fails, disable the relevant edge eligibility rule and origin gate, bypass existing cached entries, and purge only affected known URLs with approval. Keep the delivery queue for recovery. Continue uncached origin service; never revert to demo records, blanket zone purges or destructive database resets. Verify the bypass and document follow-up.
- [ ] Attach the source-plan check results for the exact staged revision. If code changed, obtain approval to reopen its owning phase and rerun its checks. Record blocked tests rather than simulating live HIT/purge proof. Update both current-branch trackers with Sarajevo timestamps.

**STOP:** Return the evidence matrix, outstanding risks and rollback status. No further phase, production deployment, commit or push is authorized.
