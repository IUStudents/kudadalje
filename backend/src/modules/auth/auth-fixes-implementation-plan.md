# Auth fixes implementation plan

**Prepared:** 2026-12-15 00:07 local time  
**Purpose:** Continue the auth fixes requested in `auth-api-routes.md` after reopening the project with `backend/src` as the workspace root.

## Continuation instructions

Read `modules/auth/auth-api-routes.md`, including each endpoint's `FIXES` section, then implement the requirements and decisions below in the appropriate source, Prisma schema, and migration files. Append a dated subject and concise implementation description to the existing `## Change log` in `modules/auth/auth-api-routes.md` when the implementation is complete. The decisions in this file have already been made; do not ask the user to repeat them. Investigate the auth hook and cookie configuration in the reopened source tree. Ask only if an unresolved item below cannot be safely resolved from the project conventions.

## Requested endpoint fixes

### `POST /auth/register`

- Check for both an existing lowercased email and an existing username before creating the account. Return a conflict error when either is already taken.
- Do not create a Redis session and do not set an auth/session cookie for a newly registered, unverified user.
- Respond with HTTP `303` and `Location: /signup/verification` so browser navigation goes to the email-verification page.
- Log the register event to loginEvent table in database which has this structure

  ```model LoginEvent {\
  id                  String    @id @default(dbgenerated("uuidv7()")) @db.Uuid\
  userId              String?   @map("user_id") @db.Uuid\
  attemptedIdentifier String?   @map("attempted_identifier")\
  eventType           String    @map("event_type")\
  failureReason       String?   @map("failure_reason")\
  ip                  String?\
  userAgent           String?   @map("user_agent")\
  browser             String?\
  os                  String?\
  deviceType          String?   @map("device_type")\
  countryCode         String?   @map("country_code") @db.Char(2)\
  city                String?\
  sessionIdHash       String?   @map("session_id_hash")\
  isNewDevice         Boolean   @default(false) @map("is_new_device")\
  notifiedAt          DateTime? @map("notified_at")\
  requestId           String?   @map("request_id")\
  createdAt           DateTime  @default(now()) @map("created_at")\
  \
  user User? @relation(fields: [userId], references: [id], onDelete: SetNull)\
  \
  @@index([userId], map: "login_events_user_idx")\
  @@index([ip], map: "login_events_ip_idx")\
  @@index([attemptedIdentifier], map: "login_events_failed_idx")\
  @@index([createdAt], map: "login_events_created_idx")\
  @@map("login_events")\
  }\
  ```

  fill as many column as possible, such as ip, useragent, os, devicetype, country etc...

### `POST /auth/login`

- Do not exclude a user based on status in the repository identifier lookup; the service must see the account state and decide how to handle it.
- Add `rememberMe` to the login request, defaulting to `false` when omitted. A normal session lasts seven days; a remembered session lasts 30 days.
- Handle account states distinctly:
  - `pending`: return HTTP `403` with a distinct pending-account error code and message for the frontend.
  - `suspended`: return HTTP `423` with a distinct suspended-account error code and message for the frontend.
  - `is_deactivated = false`: do not use a null `deactivated_date` as a reason to reject login.
  - `is_deactivated = true`: the date is expected to be present. If deactivation was less than 30 days ago, and credentials are valid, reactivate the account (set its status to active, clear `is_deactivated`, and clear `deactivated_date`) and continue login. If it has been 30 days or more, delete the user and return a distinct error code and message that the account does not exist. Use `>= 30 days` as the expiry boundary unless the project already defines a different convention.
- Preserve the existing login audit behavior and add/adjust failure reasons as needed for the new status outcomes. Also store more info to login audit loginEvent table such as ip address, userAgent, os, device type and others from that table.

### Session and token behavior

- Implement the selected two-cookie design: a short-lived auth token valid for 30 minutes plus a refresh cookie tied to the Redis session lifetime.
- The Redis-backed session lasts seven days by default or 30 days when `rememberMe` is true.
- On authenticated page/API requests, validate the auth token. When it is 30 minutes old or expired but the refresh credential is valid and the underlying session remains active, issue a new 30-minute auth token and allow the request. Rotate refresh credentials as appropriate to the existing security conventions.
- Locate the Fastify auth hook that calls `sessions.get` and assigns `req.session`; update that integration and cookie configuration. The hook path was not identifiable from the auth-only workspace, so locate it after reopening `backend/src` (search for `sessions.get`, `requireAuth`, and cookie/session registration).
- Ensure logout revokes the underlying Redis session and clears both cookies.

### `POST /auth/logout`

- After successful revocation and cookie clearing, redirect with HTTP `303` to `/`. Only remove that specific session from redis, if there are multiple sessions for the same user, leave other sessions active.

### `GET /auth/me`

- Resolve the session's UUID user ID with an ID-based Prisma lookup. Keep email/username lookup available for login; add a dedicated `findById` method if needed rather than breaking login identifier lookup.

## Decisions already confirmed by the user

- Registration uses an HTTP `303` redirect to `/signup/verification`.
- Pending and suspended account responses use `403` and `423`, respectively, with distinct error codes and messages.
- `is_deactivated` is the authoritative boolean for applying the 30-day deactivation rule. If false, a null date does not prevent login; if true, the date is expected to be non-null.
- Valid credentials for a deactivated account still within the recovery window reactivate it and continue login.
- Use two cookies: a 30-minute auth token and a long-lived refresh cookie that can issue a replacement auth token.
- The ordinary/remembered Redis session durations are seven/30 days.
- The user did not know the auth hook path; the next session should find it in the source tree.

## Files and paths already identified

Paths are relative to the `backend` directory unless otherwise stated.

- `src/modules/auth/auth-api-routes.md` — endpoint descriptions, all `FIXES`, and the change log to append to.
- `src/modules/auth/auth.routes.ts` — HTTP handlers and redirect/cookie behavior.
- `src/modules/auth/auth.service.ts` — registration, login policy, account reactivation/deletion orchestration, and session creation.
- `src/modules/auth/auth.repository.ts` — identifier, email, username, UUID lookups; registration persistence; account updates/deletion and login events.
- `src/contracts/auth.ts` — login request contract, including `rememberMe`.
- `src/lib/session-store.ts` — Redis-backed session/token lifetime and refresh behavior.
- `src/lib/errors.ts` — shared error types/status codes if new account-specific errors are needed.
- `prisma/schema.prisma` — the `User` model currently lacks `is_deactivated` and `deactivated_date`.
- `prisma/migrations/20261211_init/migration.sql` — existing initial PostgreSQL migration. Prefer a new additive migration under `prisma/migrations/` if this initial migration may already have been applied; confirm the repository's migration convention before changing SQL.

## Remaining implementation choices to resolve from repository conventions

- Choose a distinct expired-deactivated-account HTTP status/code consistent with shared errors. A reasonable default is HTTP `404`, code `account_not_found`, with an account-does-not-exist message; preserve the required distinct code and message if another project convention fits better.
- Confirm the auth and refresh cookie names, flags, serialization, and whether an existing refresh route is present. Reuse configured conventions or add the minimal wiring needed for the two-cookie flow.
- Verify user foreign-key delete behavior before implementing permanent deletion; use the existing cascade/transaction conventions so a user and related records are removed consistently.
- Ensure schema and SQL columns use the established naming style: Prisma fields `isDeactivated` / `deactivatedDate`, mapped to PostgreSQL `is_deactivated` / `deactivated_date`; default the boolean to `false` and allow the date to be null.
