# Task 02 — Authenticated Principal and Account-Status Enforcement

Status: Completed. Implemented and verified in this session.

Depends on: Task 01.
Blocks: Tasks 03 and 06.
Checkpoint: Stop after this task and report before starting Task 03.

## Objective

Load the authenticated user's current role and account status from the database during protected-route checks, populate the request principal, and consistently reject sessions that no longer represent an allowed account.

This fixes two current problems:

- `req.userRole` is declared and read but never populated.
- An existing Redis session is trusted without rechecking whether the account still exists or remains allowed to use it.

## Required behavior matrix

| Account state | Protected profile/dashboard/forum write | Logout |
| --- | --- | --- |
| Missing/deleted user | Reject `401`, revoke session | Revoke session, clear cookies, return `303` |
| `pending`, verification enabled | Reject `401`, revoke session | Revoke session, clear cookies, return `303` |
| `pending`, verification disabled | Allow | Allow |
| `active`, `emailVerified=false` | Allow; grandfathered | Allow |
| `active`, `emailVerified=true` | Allow | Allow |
| `suspended` | Reject `401`, revoke session | Revoke session, clear cookies, return `303` |
| Deactivated | Reject `401`, revoke session | Revoke session, clear cookies, return `303` |
| Invalid stored role | Fail closed with `401`, revoke session | Revoke session, clear cookies, return `303` |

Login-specific pending/suspended errors are handled in Task 06. For an already-issued session, use a generic `401` so the frontend redirects to login, where a fresh login attempt can receive the specific account-state error.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, backend blueprint, and current backend tracker.
- `backend/src/plugins/session.ts`
- `backend/src/plugins/auth-guards.ts`
- `backend/src/types/fastify.d.ts`
- `backend/src/lib/session-store.ts`
- `backend/src/lib/permissions.ts`
- `backend/src/lib/errors.ts`
- `backend/src/modules/auth/auth.routes.ts`
- `backend/src/modules/auth/auth.service.ts`
- `backend/src/modules/auth/auth.repository.ts`
- `backend/src/modules/users/users.routes.ts`
- `backend/src/modules/forum/forum.routes.ts`
- Existing backend app/auth tests.

## Allowed change area

- Auth guard/session/principal plumbing.
- Auth repository principal query.
- Auth/users/forum route guard usage where required.
- Backend tests and tracker/documentation.

Do not implement registration, SMTP, dashboard content endpoints, or frontend changes in this task.

## Subtasks

### 2.1 Record the baseline

- [x] Inspect `git status`, preserve unrelated changes, and append a Task 02 start entry to the backend tracker.
- [x] Confirm Task 01's canonical `/api/users/me` route is present before proceeding.
- [x] Identify every route using `requireAuth`, `requireRole`, or `requireCapability`.
- [x] Identify every direct read of `req.session` and `req.userRole`.

### 2.2 Define the principal shape

- [x] Define a minimal principal type containing `userId`, `role`, `status`, `emailVerified`, and `isDeactivated`.
- [x] Decorate the Fastify request with `principal` initialized to `null`.
- [x] Keep `userRole` populated for existing forum/guard code, or refactor all readers to `principal.role` in this task. Do not leave two sources of truth.
- [x] Validate the stored role with the existing role guard/helper; unknown roles fail closed.
- [x] Do not put email, password hash, session token, or other private fields on the principal.

### 2.3 Add the repository principal query

- [x] Add an auth-repository method such as `findPrincipalById(userId)`.
- [x] Query `User` by primary key and select only principal fields.
- [x] Return `null` for a missing user.
- [x] Do not include credentials or relations.
- [x] Keep Prisma access inside the repository layer.

### 2.4 Load and enforce the principal in guards

- [x] Keep the session plugin responsible only for Redis session lookup and cookie refresh.
- [x] In `requireAuth`, require a Redis session first.
- [x] Load the principal from the database for that session user ID.
- [x] Apply the behavior matrix above, including the email-verification toggle value supplied by configuration. If Task 05 has not yet added the toggle, introduce only the minimal configuration read needed here or stop and report the dependency; do not invent a second toggle name. The locked name is `EMAIL_VERIFICATION_ENABLED`.
- [x] On rejection, revoke the Redis session when a session token is available and return `401` with a stable machine-readable code such as `session_account_inactive`.
- [x] On success, attach `req.principal` and the compatible role value before the handler runs.
- [x] Make `requireRole` and `requireCapability` use the loaded principal role.
- [x] Ensure public routes do not fail merely because a stale cookie exists; enforcement happens in protected guards, not during public session parsing.
- [x] Avoid loading the principal more than once per request if multiple guards run.

### 2.5 Fix route actor construction

- [x] Update forum `actorOf()` to use the loaded principal instead of defaulting missing role to `user`.
- [x] If a protected forum handler somehow runs without a principal, throw `UnauthorizedError`; never silently downgrade or upgrade role.
- [x] Confirm moderation routes still require `moderator` or `admin`.
- [x] Confirm ordinary authenticated writes receive the database role, including `student`, `alumni`, and `eif`.
- [x] Confirm `/api/auth/me` and `/api/users/me` use the protected principal path.
- [x] Confirm users service still scopes every query by session/principal user ID.

### 2.6 Preserve logout as an escape hatch

- [x] Do not apply account-status rejection to logout.
- [x] If a session token exists, revoke it even when the user is missing, pending, suspended, or deactivated.
- [x] Clear both session and auth-token cookies with path `/`.
- [x] Return the existing `303` redirect to `/` after successful revocation/clearing.
- [x] If no session exists, preserve the existing unauthenticated behavior expected by the frontend, which treats logout `401` as already logged out.
- [x] Never require the user to log in successfully before they can clear a stale session.

### 2.7 Error contract

- [x] Ensure protected-route account-state rejection is `401` problem JSON.
- [x] Include a stable `code` field in the problem response if the shared error handler does not already do so; coordinate with Task 06 so only one error-shape implementation exists.
- [x] Do not reveal whether a deleted, suspended, or pending account caused an existing-session rejection.
- [x] Do not log session tokens, cookies, passwords, or principal private data.

### 2.8 Add focused tests

- [x] Missing session -> `401`.
- [x] Valid active user -> principal and role populated.
- [x] Active unverified user -> allowed.
- [x] Pending user with verification enabled -> `401` and session revoked.
- [x] Pending user with verification disabled -> allowed.
- [x] Suspended user -> `401` and session revoked.
- [x] Deactivated user -> `401` and session revoked.
- [x] Deleted user -> `401` and session revoked.
- [x] Invalid stored role -> `401` and session revoked.
- [x] Moderator/admin role guard succeeds only for the correct database role.
- [x] Capability guard uses the database role.
- [x] Forum actor receives the real role and never defaults silently.
- [x] Logout succeeds for pending, suspended, deactivated, and deleted-account sessions and clears both cookies.
- [x] Public route with stale cookie does not become a protected-route failure unless that route explicitly requires auth.

### 2.9 Verify and document

- [x] Run only authorized backend tests/typecheck/build.
- [x] Run `git diff --check`.
- [x] Record implementation, test results, and any unrun checks in the backend tracker.
- [x] Stop and report. Do not start Task 03 without user instruction.

## Guards and assumptions

- Redis proves session possession; PostgreSQL proves current account state and role.
- Existing active unverified users are grandfathered.
- Pending enforcement depends on `EMAIL_VERIFICATION_ENABLED`.
- Logout must remain available for invalid account states.
- Fail closed on unknown roles or missing users.
- Never accept role or user ID from the client.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Every protected route sees a database-loaded principal and correct role.
- Invalid account sessions are rejected and revoked consistently.
- Logout remains an escape hatch.
- Forum role/capability checks no longer operate on an unpopulated role.
- Focused tests and authorized checks pass or unrun checks are explicitly reported.
