# Account bookmarks · university and program only

**Planning revision, 25 December 2026. No implementation or verification claimed.** Start at [Phase 1](01-identity-and-contracts.md) on explicit approval. This replaces the previous catalog prerequisite and demo-key mapping requirements in full. Earlier tracker entries are history, not gates.

## Scope and source of truth

- Add authenticated bookmark status, save and remove to the existing university header, program list and program title. Keep the existing owner dashboard list; make university/program removal and Undo use the same writes. The authenticated session supplies the owner, never a request parameter.
- Only real `university_bookmarks` and `program_bookmarks` rows determine membership. No demo session, local bookmark list, `bookmarkKey` lookup, demo migration, storage fallback or default-to-unsaved on failure. Optimistic state is temporary, never a persisted source.
- Faculty is **only a program path segment**. Remove the demo faculty action. Existing faculty bookmarks remain readable in the legacy list/export, without new controls or writes. No offering bookmarks, new tables, migrations or account fields.
- No SSR, loaders, hydration, server origins, route changes, catalog conversion, public API work, seed/import work or dependency on another plan. Leave existing page content and navigation alone. A missing catalog match disables that target, not the project.

## One contract for all phases

Paths below are the final HTTP paths in either locale. Use the existing `/api/users` mount. All three new operations require authentication and private, non-stored responses.

| Operation | Input | Success (200) |
| --- | --- | --- |
| `GET /api/users/me/bookmarks/keys` | Query `universitySlug` only | `{ universitySlug, university: { id, saved }, programs: [{ facultySlug, programSlug, id, saved }] }` |
| `POST /api/users/me/bookmarks` | JSON `{ type, id }` | `{ type, id, saved: true }` |
| `DELETE /api/users/me/bookmarks` | Query `type` and `id`, no body | `{ type, id, saved: false }` |

`type` is exactly `university` or `program`. `id` is the corresponding **entity UUID**, not a bookmark row ID, offering ID, page key or slug. Use `(type, id)` for equality and pending writes. POST sets saved; DELETE sets absent. Neither toggles. Reject malformed or extra inputs with 400, unauthenticated requests with 401, and unavailable lookup/save targets with 404. A valid DELETE without an owner row is still successful.

The new GET returns **all eligible program identities in that one university**, including unsaved ones, not just saved keys. Include only published, non-deleted targets and ancestors. Match the university slug and both child segments exactly. A returned `saved: false` is actionable; an omitted program is unavailable. This distinction lets a page with unmatched entries work without guessing IDs or issuing a request per icon. No names, offerings, translations, owner IDs or unrelated catalog data in this response.

Keep the existing `GET /api/users/me/bookmarks?page=…&pageSize=…&locale=bs|en` **only for listing dashboard cards**. It is not a status endpoint. Never scan its pages for a button, and never issue a status GET per dashboard card. The dashboard already provides the type and entity UUID.

## Dependency order

| Phase | Required input | Deliverable |
| --- | --- | --- |
| [1 · Contracts](01-identity-and-contracts.md) | Phase approval only; no database | Strict schemas and unit cases |
| [2 · Owner API](02-owner-api.md) | 1 passed; isolated test database permission | Three routes, exact persistence and owner isolation |
| [3 · Browser state](03-browser-state.md) | 2 passed | Typed requests, exact lookup and optimistic state |
| [4 · Controls](04-catalog-controls.md) | 3 passed | Existing buttons and login intent use only the owner API |
| [5 · Dashboard](05-dashboard.md) | 4 passed | Real card removal, Undo and explicit paging |
| [6 · Acceptance](06-acceptance.md) | 5 passed; isolated accounts | Browser, API and database evidence |

Implement one phase per explicit approval. A phase needs only its listed predecessor, its own permissions and relevant checks. Do not reopen unrelated work. Paths in phase files start at repository root; **create** means a new destination, not a missing prerequisite. Edit only listed files, plus the active phase checklist and relevant branch tracker.

## Request budget

1. Wait for a verified account. Guests, unresolved sessions and auth errors trigger zero bookmark requests. A signed-in detail visit reads status once; children share the same result. An actual return or new detail target starts a new visit. Rerender, faculty selection, hash, focus and reconnect do not.
2. A valid activation changes only its target immediately, then sends one POST or DELETE. Lock that target until settlement. Confirm or roll back only that target. Never reload, navigate, invalidate, refetch profile/list/status or retry automatically because of a write. A login return and explicit dashboard paging are separate user actions.
3. Never display one owner's data to another. Discard private state on account change or logout. Ignore late results. Reconcile uncertain outcomes on the next genuine read.

## Verification and approval gate

- Follow `AGENTS.md` and the active area's guide (`backend/ai/AGENTS.md` or `frontend/AGENTS.md`). Record approvals, actions and evidence in [backend tracker](../bookmarks-api.md) and/or `frontend/ai/kudadalje-agent-docs/progress/feat/bookmarks-api.md` using `YYYY-MM-DD HH:mm CET/CEST | Actor | Action | Result` in Europe/Sarajevo. Keep previous entries. Never commit or push.
- Obtain explicit permission for backend shell commands, tests/builds and isolated database use as applicable. Planning permission does not carry forward. Never use production data. Use synchronous timeouts, capped output and preserve command exit codes.
- **Backend**, from `backend/`: run each phase's named `npm test -- <file>` separately, then `npm run typecheck` and `npm run build` for code changes. Tests belong in `test/unit/` or `test/integration/`.
- **Frontend**, from `frontend/`: `node --test tests/bookmarks.test.mjs`, targeted Biome on changed files, then `npx @biomejs/biome ci .`, `npm run check`, `npm run build`. Check BS/EN keys and placeholders for changed dictionaries.
- Record actual files, expected vs observed results, sanitized evidence and remaining issues. Only mark verified when required checks pass; identify skipped/failed checks precisely. Do not expand scope to fix unrelated failures. Stop after the phase and request separate approval for the next. Phase 6 ends with handoff, not deployment.
