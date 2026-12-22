# Task 07 — Email Verification and Resend Flow

Status: In progress. Verification/resend flows and focused service/repository/frontend interaction coverage are implemented and targeted checks pass; items still unchecked below are not claimed as verified.

Depends on: Tasks 04, 05, and 06.
Blocks: Task 08.
Checkpoint: Stop after this task and report before starting Task 08.

## Objective

Implement the complete verification-token lifecycle and bilingual frontend verification page:

- `POST /api/auth/verify-email`
- `POST /api/auth/resend-verification`
- Frontend route `/signup/verification` for Bosnian and `/en/signup/verification` for English.

Registration navigation to this page is wired in Task 08, but the page and APIs must be complete in this task.

## Verify-email contract

Request:

```json
{ "token": "raw-base64url-token" }
```

Success returns `200` JSON and creates no session:

```json
{ "verified": true }
```

Rules:

- Hash the submitted token with SHA-256 and look up only the hash.
- Token must exist, be unconsumed, not invalidated, and not expired.
- Expired, consumed, invalidated, malformed, and unknown tokens all return the same generic `400` code: `verification_token_invalid_or_expired`.
- Successful verification transactionally consumes the token and sets `emailVerified=true`.
- If the user status is `pending`, set it to `active`.
- If the user is suspended or deactivated, set `emailVerified=true` but do not override suspended/deactivated state.
- A token can succeed only once, including under concurrent requests.
- Verification never creates a session or sets auth cookies.
- Raw token is never logged or persisted by frontend or backend.

## Resend-verification contract

Request:

```json
{ "email": "amina@example.com" }
```

For every syntactically valid email, return generic `202`:

```json
{ "accepted": true }
```

Rules:

- Normalize email by trimming and lowercasing.
- Return the same `202` for unknown email, already verified/active account, suspended/deactivated account, cooldown, disabled verification mode, and mail-send failure.
- Only send mail when verification is enabled, the account exists, status is `pending`, email is unverified, and the account is not deactivated.
- Enforce a 60-second cooldown based on the latest token creation time for that user.
- During cooldown, create no token and send no mail, but still return generic `202`.
- After cooldown, transactionally invalidate earlier unconsumed tokens and create a new hashed token expiring in 24 hours.
- Send mail after the token transaction commits.
- If mail fails, keep the new token, log only sanitized metadata, and still return generic `202`.
- Invalid email syntax may return `400 validation_failed`; do not reveal account existence.
- Apply existing rate-limit infrastructure where appropriate without changing the generic response shape.

## Frontend verification page

Route files/components should follow existing frontend conventions, expected approximately:

- `frontend/src/routes/{-$locale}/signup/verification.tsx`
- A dedicated auth verification component under `frontend/src/components/auth/`.
- API client functions/types in `frontend/src/lib/api.ts`.
- Bosnian and English copy in `frontend/content/locale/bs/auth.json` and `frontend/content/locale/en/auth.json`.

Page behavior:

- If a `token` query parameter exists, capture it once, immediately remove it from the visible URL with history replacement, and submit it once to `POST /api/auth/verify-email`.
- Prevent duplicate submission from React strict-mode/effect re-entry or double clicks.
- Never store the token in local storage, session storage, cookies, analytics, or logs.
- Show loading, success, invalid/expired, and service-error states.
- On success, offer a locale-preserving link/button to login; do not auto-login.
- If no token exists, show an explanation and resend form.
- Resend form accepts email, shows pending state, and always shows the same generic accepted message for syntactically valid submissions.
- Invalid/expired token state also offers resend.
- Service failure offers retry for verification when a token is still held in memory, and resend as an alternative.
- Preserve locale in login/signup links.
- Add matching Bosnian and English copy for every state.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, frontend `AGENTS.md`, relevant blueprints, and both branch trackers.
- Task 04 token schema, Task 05 mail/config interface, and Task 06 registration implementation.
- Backend auth contract/routes/service/repository/mapper.
- Frontend API client, auth page/form patterns, locale loading, and route conventions.
- Existing frontend auth/dashboard tests.

## Allowed change area

- Backend auth verification/resend contract, routes, service, and repository.
- Frontend verification route/component, API client, auth translations, and focused tests.
- Frontend/backend trackers and documentation.

Do not change registration fields, dashboard tabs, settings, or demo behavior in this task.

## Subtasks

### 7.1 Record the baseline

- [x] Inspect `git status`, preserve unrelated changes, and append Task 07 start entries to frontend and backend trackers.
- [ ] Confirm Tasks 04, 05, and 06 are complete.
- [x] Confirm the exact localized verification route convention before creating files.
- [x] Confirm registration mail links point to the same route shape.

### 7.2 Add backend contracts

- [x] Define verify-email body schema with a bounded non-empty token string.
- [x] Define verify-email success response `{ verified: true }`.
- [x] Define resend body schema with normalized valid email.
- [x] Define resend response `{ accepted: true }`.
- [x] Reuse stable problem-error codes from Task 06.

### 7.3 Implement token verification transactionally

- [x] Hash the submitted token before repository lookup.
- [x] In one transaction, claim/consume only an unconsumed, non-invalidated, unexpired token.
- [x] Guard against concurrent verification so only one request succeeds.
- [x] Update the user email-verified flag and pending-to-active transition in the same transaction.
- [x] Preserve suspended/deactivated state.
- [x] Roll back token consumption if the user update fails.
- [x] Return generic invalid/expired error for every unusable token.
- [x] Create no session and set no cookies.

### 7.4 Implement resend safely

- [x] Normalize email and look up the account without revealing existence.
- [x] Check verification toggle, pending/unverified/not-deactivated eligibility, and 60-second cooldown.
- [x] If eligible and outside cooldown, invalidate old unconsumed tokens and create a new hashed token transactionally.
- [x] Build the localized verification URL using the account locale.
- [x] Send mail after commit.
- [x] Return generic `202` for every syntactically valid email outcome.
- [x] Log only sanitized operational metadata; never log email token, raw token, SMTP credentials, or verification URL.

### 7.5 Register backend routes

- [x] Add `POST /api/auth/verify-email`.
- [x] Add `POST /api/auth/resend-verification`.
- [x] Attach request/response schemas.
- [x] Do not require authentication for either route.
- [x] Apply existing rate limiting where the project convention supports it.
- [x] Ensure route handlers delegate business rules to the service.

### 7.6 Add frontend API client functions

- [x] Add typed `verifyEmail(token)` and `resendVerification(email)` functions.
- [x] Send JSON with credentials included and `cache: "no-store"` consistent with the existing API client.
- [x] Preserve stable backend error code/status in the frontend API error type.
- [x] Never log or persist token/email beyond the immediate request and form state.

### 7.7 Build the bilingual verification page

- [x] Create the localized verification route.
- [x] Capture and remove the token query parameter immediately.
- [x] Submit the token exactly once.
- [x] Implement loading, success, invalid/expired, service-error/retry, no-token, and resend states.
- [x] Implement resend pending and generic accepted states.
- [x] Link success to locale-preserving login.
- [x] Add matching Bosnian and English translations.
- [x] Ensure keyboard focus, labels, alerts/status roles, and disabled pending states are accessible.
- [x] Ensure the page works when opened directly without a token.
- [x] Ensure refreshing after token removal does not resubmit a consumed token.

### 7.8 Add focused tests

Backend:

- [x] Valid token verifies once, activates pending user, sets email-verified, creates no session.
- [x] Reused token fails generically.
- [x] Expired, invalidated, malformed, and unknown tokens fail with the same code.
- [x] Concurrent verification allows only one success.
- [x] Suspended/deactivated user becomes email-verified without losing that account state.
- [x] Resend returns generic `202` for unknown, active, verified, suspended, deactivated, cooldown, disabled-mode, and mail-failure cases.
- [x] Eligible resend invalidates old token, creates new hashed token, and sends localized mail.
- [x] Cooldown resend creates no token and sends no mail.
- [x] Invalid email syntax returns validation error without account disclosure.

Frontend:

- [x] API client sends exact verify/resend payloads.
- [x] Token is removed from URL and submitted once.
- [x] Success, invalid/expired, service-error, no-token, and resend states render correct localized copy.
- [x] Login link preserves locale.
- [x] Token is not written to browser storage or console.
- [x] Translation keys match between Bosnian and English.

### 7.9 Verify and document

- [x] Run only authorized backend tests/typecheck/build.
- [x] Run focused frontend tests, Biome, typecheck, and build as required by frontend guidance.
- [x] Run `git diff --check`.
- [x] Record implementation and verification results in both trackers.
- [x] Stop and report. Do not start Task 08 without user instruction.

## Guards and assumptions

- Raw tokens exist only in the email link, page memory, and immediate POST body.
- Only token hashes are stored.
- Verification is single-use and expires after 24 hours.
- Resend is enumeration-safe and cooldown-limited.
- Verification never auto-logs the user in.
- Suspended/deactivated state is not overridden by email verification.
- Bosnian verification URL is unprefixed; English uses `/en`.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Verify and resend endpoints match the exact contracts above.
- Token lifecycle is transactional, single-use, expiring, and resend-invalidating.
- Frontend page handles token, no-token, success, failure, and resend states bilingually.
- No token persistence/logging occurs.
- Focused tests and authorized checks pass or unrun checks are explicitly reported.
