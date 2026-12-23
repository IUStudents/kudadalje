## 9. Phase Seven: Verification And Rollout

### Phase Scope And Resolved Decisions

Verification must prove the resolved policies, not just endpoint availability: submitted-language profile text, email verification before replacement, hard deletion, unavailable two-factor, revoke-all including the current session, safe public avatar references, owner-only CSV export, and lazy tab loading with 150 ms hover prefetch and a 5-second cache. Security checks must show that no response or log contains credentials, token hashes, two-factor material, raw session IDs, or another user's data.

### Task 8: Validate Security, Data Integrity, And Delivery Readiness

1. Run the backend affected typecheck and build only when the implementation task explicitly authorizes those checks.
2. Run the frontend Biome check, frontend typecheck/check, and build for the changed settings integration when authorized.
3. Keep command output truncated according to the repository instructions.
4. Start with focused contract tests for each settings endpoint.
5. Run repository tests for owner isolation and transaction behavior.
6. Run route tests for authentication, validation, conflict handling, and response redaction.
7. Verify user A cannot GET user B data through any path or identifier manipulation.
8. Verify user A cannot PATCH user B data through body fields, query fields, or guessed session IDs.
9. Verify guests receive 401 and no database-backed settings response.
10. Verify deactivated users cannot continue using authenticated settings routes.
11. Verify password hashes, token hashes, two-factor secrets, and raw session IDs never appear in responses or logs.
12. Verify profile link replacement is atomic under a simulated failed service-key validation.
13. Verify omitted PATCH fields remain unchanged in every tab.
14. Verify explicit null values clear nullable profile fields where supported.
15. Verify notification defaults are returned before a settings row exists.
16. Verify notification first save creates exactly one row and later saves update it.
17. Verify locale updates reference an enabled `Locale` row.
18. Verify unsupported timezone values are rejected.
19. Verify quiet-hour values are validated and stored in the expected five-character format.
20. Verify email changes follow the chosen immediate or verification-based policy.
21. Verify a pending email cannot overwrite another verified email.
22. Verify password changes invalidate the intended sessions and preserve or revoke the current session according to policy.
23. Verify one-session revoke cannot remove the current session accidentally.
24. Verify revoke-all behavior matches the UI wording and cookie behavior.
25. Verify login history is owner-filtered, bounded, ordered newest first, and sanitized.
26. Verify account deactivation revokes sessions and blocks subsequent settings reads.
27. Verify account export excludes secrets and includes only the owner's permitted data.
28. Verify hard-delete or soft-delete behavior against questions, replies, bookmarks, audit logs, and login events.
29. Verify the frontend save indicator appears only after a successful server response.
30. Verify failed saves retain drafts and show localized errors.
31. Verify tab switching does not erase unsaved input unexpectedly.
32. Verify changing the saved locale does not change the current URL unexpectedly.
33. Verify both Bosnian and English settings labels and errors exist with matching keys.
34. Verify direct navigation to `/settings` and `/en/settings` uses the authenticated account only.
35. Verify the initial loading state does not briefly render another account's cached settings.
36. Verify query cache keys include the authenticated user identity or are cleared on logout.
37. Verify API responses are stable after Prisma client regeneration.
38. Verify migration rollback or recovery instructions exist before deploying schema changes.
39. Record migration, contract, repository, route, frontend, and test results in both branch trackers.
40. Do not commit or push; those actions remain developer-only under the repository instructions.
41. Capture representative request and response examples for each approved endpoint.
42. Capture the exact authorization test proving two authenticated users remain isolated.
43. Capture the migration status and generated-client version used during verification.
44. Capture known limitations such as unavailable two-factor or deferred hard deletion.
45. Confirm frontend and backend localization keys remain paired for every new message.
46. Confirm no unrelated files were modified during settings integration.
47. Confirm the branch trackers contain actual Sarajevo timestamps for each implementation action.
48. Deliverable: a review-ready verification record with known limitations and test evidence.
49. Exit condition: the settings feature is ready for developer review with no unresolved security ambiguity.

## 10. Proposed Endpoint Summary

The recommended endpoint set is:

- `GET /api/users/me/settings`
- `GET /api/users/me/settings/profile`
- `PATCH /api/users/me/settings/profile`
- `GET /api/users/me/settings/account`
- `PATCH /api/users/me/settings/account`
- `GET /api/users/me/settings/security`
- `GET /api/users/me/settings/notifications`
- `PATCH /api/users/me/settings/notifications`
- `POST /api/users/me/settings/security/sessions/:sessionId/revoke`
- `POST /api/users/me/settings/security/sessions/revoke-all`
- `POST /api/users/me/settings/account/password`
- `POST /api/users/me/settings/account/deactivate`
- `GET /api/users/me/settings/export`

Conditional endpoints, only if the product decisions approve them:

- `POST /api/users/me/settings/account/email-change`
- `POST /api/auth/email-change/verify`
- `POST /api/users/me/settings/security/2fa/setup`
- `POST /api/users/me/settings/security/2fa/confirm`
- `DELETE /api/users/me/settings/security/2fa`
- `DELETE /api/users/me/settings/account`

The three editable tab GET/PATCH pairs are intentionally explicit for Profile, Account, and Notifications.

Security is intentionally GET plus action routes because session revocation and two-factor setup are commands, not ordinary field patches.

If the product requires a Save button on Security, add `PATCH /api/users/me/settings/security` with a narrowly scoped body for an already verified persisted security preference; do not make it a no-op wrapper around session actions.

## 11. Open Questions For Confirmation

1. Should `bio` and `job` be one shared submitted-language string or separate Bosnian/English values?
   - bio and job should be as users inputs them, won't be translated
2. Should an email change require verification before replacing the current email?
   - yes changing and saving changed email should again send verify email
3. Does “delete account” mean immediate hard deletion, soft deletion, or a delayed deletion request?
   - account deletion should be hard deletion
4. Should two-factor authentication be implemented now or remain an unavailable preview?
   - it should remain a disabled preview, it wont be implemented in backend for now
5. Should the current session be retained by “log out everywhere” or revoked too?
   - No, log out everywhere deletes all the active user sessions and log out even from current session
6. Where should avatar images be stored and what should `avatarUrl` point to?
   - avatar images should be stored in frontend public directory so the images can be cached. if you think there is a better option, suggest me - but keep in mind images will be public and displayed on all pages even public so they need to be cached
7. Should the server export endpoint be part of this delivery?

- yes, implement export as one big csv file of users data from database

8. Should the initial page use aggregate settings GET or load each tab lazily?

- Fetch each tab lazily while also enabling prefetch on hover of 150ms on other tab, with tab= query in url for that tab and also keeping json in TanStack browser cache for 5s.

## Phase Seven Verification Record

Verification date: 2026-12-23, Europe/Sarajevo. No application behavior changes were required during Phase Seven; this record captures the implementation evidence and rollout boundary.

### Automated Evidence

- Focused backend settings suites: 4 files, 30 tests passed. Coverage includes contracts, owner-scoped repository reads and writes, transaction boundaries, Redis session actions, route authorization, CSV export redaction, guest rejection, current-session protection, and cookie clearing.
- Complete backend suite: 14 files, 132 tests passed.
- Backend `npm run typecheck -- --pretty false`: passed.
- Backend `npm run build`: passed.
- Frontend `npx @biomejs/biome ci .`: passed; 198 files checked, no fixes.
- Frontend `npm run check`: passed; TanStack route generation and TypeScript validation completed.
- Frontend `npm run build`: passed; settings route bundles were generated successfully.
- `git diff --check`: passed during the Phase Seven workspace review.

### Security And Policy Evidence

- Every settings route uses `req.principal.userId`; request bodies, query strings, and URL identifiers cannot select another owner. The exact evidence is `settings.routes.test.ts` (`uses the authenticated owner and strips forbidden profile fields`) plus `users.repository.test.ts` (`keeps profile reads owner-scoped...`), which calls the repository with both owner and second-user IDs and expects the second read to be empty.
- Guests are rejected before repository lookup by the settings route test. Deactivated, suspended, invalid, and pending principals are rejected by `auth-guards.ts`, which revokes the session before returning `401`.
- Response and export assertions exclude password hashes and token hashes. Session responses expose only hashed session identities and sanitized timestamps/device metadata; raw cookie tokens, credential hashes, two-factor material, and failed-login identifiers are not selected.
- Profile link replacement validates service keys before deleting existing links, and the repository test verifies the failed validation leaves the replacement untouched.
- Omitted PATCH fields preserve existing values; explicit nullable profile values are passed through the profile patch contract. Notification reads return defaults before a row exists, first save uses an upsert, and later saves update the same owner row.
- Email changes preserve the current email, store a pending address, create a hashed verification token, and only replace the email after public verification. Conflict checks prevent a pending address from claiming another verified email.
- Password changes revoke other sessions by policy while preserving the current session. Revoke-one rejects the current session, while revoke-all revokes every owner session and clears both authentication cookies.
- Account deactivation revokes sessions and blocks later authenticated settings requests. Account deletion is implemented as a transactional hard delete, but live referential behavior still requires database-backed verification before deployment.
- Frontend settings query keys include the authenticated user ID, successful responses use a 5-second stale time, tab data loads lazily, and pointer hover prefetch waits 150 ms. The settings route preserves `tab=...` without changing the locale URL unexpectedly.
- Bosnian and English settings catalogs have matching key sets.

### Representative Endpoint Evidence

All examples below require the authenticated session cookie and are owner-scoped to that session:

```http
GET /api/users/me/settings/profile
PATCH /api/users/me/settings/profile
{"bio":"Submitted text","job":"Engineer","links":[]}

GET /api/users/me/settings/account
PATCH /api/users/me/settings/account
{"email":"new@example.com","visibility":"members"}

GET /api/users/me/settings/security
POST /api/users/me/settings/security/password
{"currentPassword":"...","newPassword":"...","revokeOtherSessions":true}
POST /api/users/me/settings/security/sessions/:sessionId/revoke
POST /api/users/me/settings/security/sessions/revoke-all

GET /api/users/me/settings/notifications
PATCH /api/users/me/settings/notifications
{"emails":true,"quiet":true,"from":"22:00","until":"07:00"}

POST /api/users/me/settings/account/deactivate
DELETE /api/users/me/settings/account
GET /api/users/me/settings/export
```

Successful writes return the normalized replacement for the affected tab, revoke-all returns an acknowledgement with the revoked count and current-session policy, and export returns `text/csv; charset=utf-8` containing only bounded owner data.

### Rollout Status And Limitations

- Prisma CLI and generated client: `7.10.1`.
- `npx prisma migrate status` could not complete because PostgreSQL was unavailable at `localhost:5432` (`P1001`). Migration application, rollback execution, and live hard-delete relation behavior remain deployment checks rather than passed local evidence.
- Phase One documents rollback steps for the pending-email field, email-change-token table/indexes/foreign key, and notification time constraints.
- Two-factor remains an intentionally disabled preview; no backend setup, confirmation, recovery-code, or secret flow was added.
- No commit or push was performed. The frontend and backend branch trackers contain Sarajevo timestamps for the implementation and verification actions.

Exit assessment: application checks are green and the settings feature is ready for developer review, subject to running migration status and database-backed lifecycle verification against the deployment PostgreSQL instance.
