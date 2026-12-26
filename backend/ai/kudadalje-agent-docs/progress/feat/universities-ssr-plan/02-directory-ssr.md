# 02 · Locale resolution and SSR university directory

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** Phase 1 passed, Phase 2 explicitly approved. Confirm the configured public HTTPS origin for each environment. **End:** correct localized directory in the first HTML response, without changing detail rendering yet.

## Tasks

- [ ] **`frontend/src/routes/{-$locale}/route.tsx`, `frontend/src/lib/localeCookie.ts`, `frontend/src/routes/__root.tsx`** — inspect the existing route context and `LocaleCookieSync` before editing. Scope pre-SSR preference handling to the two university routes. Reuse existing parsing and localization helpers. Read the request cookie through a server-only boundary; use the browser helper on client navigation. An unprefixed English preference triggers one temporary redirect before child loading; explicit `/en` never redirects back. Keep unrelated paths and the switcher's behavior intact. Prevent duplicate hydration redirects and cookie loops. Protect redirects and page HTML from shared caching.
- [ ] **`frontend/src/lib/publicApi.ts` (new)** — create a strict, credential-free JSON GET helper for public resources. On SSR use a server-only, deployment-configured trusted API origin (e.g. `PUBLIC_API_ORIGIN`), not a request-derived Host or relative URL. In production point it at the same proxied HTTPS host used by browser `/api` requests and purges. Allow a configured direct local test origin only in development. Accept abort signals; distinguish HTTP 404, transport errors and invalid JSON. Keep default HTTP caching for normal reads. Do **not** change `frontend/src/lib/api.ts`'s private `requestJson` behavior.
- [ ] **`frontend/src/lib/universityCatalog.ts` (new)** — mirror Phase 1's serialized type with strict TypeScript, validate the response shape and returned locale. Build exactly `D(locale)`. If data is memoized, isolate SSR requests, include locale in the key and avoid extending freshness past HTTP policy. Do not store a process-global viewer or cookie.
- [ ] **`frontend/src/routes/{-$locale}/universities/index.tsx`** — load `common` and `universityDirectory` dictionaries in parallel with the single directory GET using `context.locale`. Return `{locale, t, items}`; adjust `head` and `Route.useLoaderData()` together. Render the same data during hydration. Keep `view=forum` validation, title, heading and locale-aware links. Filter changes must not be loader dependencies.
- [ ] **`frontend/src/components/universities/UniversityDirectory.tsx`** — accept `items` as props instead of importing `universitiesData` or the demo `University` type. Replace `type` with `sector`, localized object indexing with scalar `name`, location with `address`. Do not fabricate accreditation: omit the row or show a localized missing-data label. Preserve public/private filters, single expanded mobile card, `#forum` links, focus behavior and accessible loading, empty, no-matches and retry states. Never fall back to mock cards after an API error.
- [ ] **`frontend/content/locale/bs/universityDirectory.json`, `frontend/content/locale/en/universityDirectory.json`** — provide matching keys/placeholders for new copy. Reuse `common` where possible. Ensure an error boundary can render translated text even if its loader failed.

## Verify from raw HTTP and then in a browser

| Initial request | Expected first result |
| --- | --- |
| `/universities` with missing, invalid or `bs` cookie | 200, `lang=bs`, Bosnian title and DB names, `D(bs)` |
| `/universities?view=forum` with `en` | One temporary redirect to `/en/universities?view=forum`, then `D(en)` only |
| `/en/universities` with `bs`, `en` or no cookie | 200 English, no redirect, `D(en)` |
| Switch EN → BS, then back, including a hash | Cookie and URL agree, state preserved, no redirect loop or mixed language |

- [ ] Use deliberately different translations and a DB-only university beyond row 20. Inspect server request logs and HTML **before JS**; expect one catalog GET per cold render, no credentials, no immediate duplicate on hydration. Check two concurrent opposite-locale requests for leakage. Verify fragment preservation in the browser rather than looking for it server-side.
- [ ] Verify all/public/private filtering, empty and failing API, retry, mobile expansion, `?view=forum` card destination and keyboard operation at 360px and desktop. Test the dependency on Phase 1 with the cache gate both off and enabled in isolation.
- [ ] Run source-plan frontend checks. Record locale cases, observed request counts, response headers, sample rendered names and results. No Cloudflare changes.

**Required evidence:** raw HTML excerpts and one server request trace per locale case.

**STOP:** Report Phase 2 only. Wait for explicit approval of [Phase 3](03-detail-and-tabs.md).
