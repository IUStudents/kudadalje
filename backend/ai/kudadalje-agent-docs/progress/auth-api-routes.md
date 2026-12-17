# Authentication API Routes

This document describes the four endpoints registered by `authRoutes` in `../../../src/modules/auth/auth.routes.ts`, including their validation, service and repository work, session effects, and response behavior.

## Shared behavior and data flow

`authRoutes` is a Fastify plugin. It uses `withTypeProvider<ZodTypeProvider>()` so the Zod schemas attached to each route define and validate the request and response shapes. The route handlers construct an `AuthRepository` from `req.server.prisma` and an `AuthService` from that repository and `req.server.sessions`. Routes handle HTTP concerns—schemas, cookies, status codes, and authentication pre-handlers—while the service handles auth rules and the repository handles Prisma operations.

On register and login, each handler passes request metadata to the service: `req.ip`, plus the `user-agent` header if it is present. The repository stores the IP and user-agent and derives browser, operating-system, and device-type fields when the user-agent identifies them.

Registration returns no session. A successful login returns a `SessionUser` under `{ user }`. `toSessionUser` selects the public identity fields (`id`, `username`, `email`, `firstName`, `lastName`, `role`, `locale`, and `avatarUrl`); it does not expose credential records or password hashes. Roles accepted at signup are only `user` and `student`, while session users may also have `alumni`, `eif`, `moderator`, or `admin` roles.

The `SessionStore` creates a random 32-byte refresh token and a separate short-lived auth token, storing only hashes in Redis. The refresh-backed session lasts seven days by default or 30 days with `rememberMe`; the auth token is valid for 30 minutes and is rotated when the valid refresh session receives an expired auth token. Cookie attributes and serialization are provided by the session plugin and route handlers.

The auth service throws shared application errors. Relevant mappings are: `UnauthorizedError` → HTTP 401, `ForbiddenError` → HTTP 403, and `ConflictError` → HTTP 409. Invalid request bodies are rejected through the route's Zod schema; their exact error response format is determined by the server's Fastify error handling, not declared in these route response schemas.

## `POST /auth/register`

**Purpose:** Create a pending, unverified account and redirect the browser to email verification.

**Authentication:** None declared; this is a public route.

**Request body (`registerBodySchema`):**

- `username`: 3–16 letters, digits, or underscores.
- `email`: valid email address, at most 254 characters, and one of `students.ius.edu.ba`, `gmail.com`, `hotmail.com`, `icloud.com`, `outlook.com`, `unsa.ba`, or `ibu.edu.ba`.
- `password`: 8–128 characters with at least one uppercase letter, lowercase letter, number, and special character.
- `firstName`, `lastName`: nonempty, at most 50 characters each.
- `role`: one of `user` or `student`.
- `locale`: locale schema; defaults to `bs` when omitted.

**What happens:**

1. The handler constructs the auth service and calls `register(req.body, metadata)`.
2. The service independently checks that the requested role is in `PUBLIC_SIGNUP_ROLES`; a role not allowed for self-registration produces `403 Forbidden` (`Role cannot be self-declared at registration`). The route schema already restricts the accepted values, and the service is an additional business-rule check.
3. The repository looks for an existing user by lowercased email. If found, the service returns `409 Conflict` (`Email already registered`).
4. The repository hashes the plaintext password using Argon2id (configured memory cost 19456, time cost 2, parallelism 1), generates the user ID with `uuid` package UUID v7, and creates the user with related credentials in Prisma. The email is stored lowercased; database defaults set `emailVerified` to `false` and `status` to `pending`. If a database unique constraint still fails (for example, because of a concurrent request or another unique field), Prisma `P2002` is mapped to a `409 Conflict`.
5. The service records a `register` login event with available request metadata and maps the created record to a `SessionUser`.
6. The handler creates no session and redirects with HTTP `303` to `/signup/verification`.

**Success response:** `303`, `Location: /signup/verification`, with no auth or session cookie.

**Expected failures:** malformed body → schema validation error; disallowed role → 403; already-registered email or username, or a database uniqueness collision → 409. Database failures may also fail the request.

**FIXES:**

1. Route should also check if the username already exists and return an error if it exists in database.
2. Registered users should not be logged in automatically, but rather, they should be redirected to a page that asks them to verify their email. (I will create this mage later, you just redirect to page /signup/verification). That means not to create sessiontokens for them in redis or to send them to browser since that will only be possible after they verify and login.

## `POST /auth/login`

**Purpose:** Verify credentials and start a fresh session.

**Authentication:** None declared; this is a public route.

**Request body (`loginBodySchema`):**

- `identifier`: 3–254 characters; can be an email or username.
- `password`: 8–128 characters.
- `rememberMe`: optional boolean; defaults to `false`.

**What happens:**

1. The handler calls `login(req.body, metadata)` on a newly constructed auth service.
2. The repository searches for a user whose lowercased email matches the identifier or whose username matches it exactly, includes related credentials, and does not filter by status.
3. If there is no user or no credentials, the service records a `login_failure` event with reason `unknown_user` and no user ID, then throws `401 Unauthorized` with `Invalid credentials`.
4. Pending accounts produce `403 account_pending`; suspended accounts produce `423 account_suspended`. A deactivated account with valid credentials is reactivated when the deactivation is less than 30 days old; at 30 days or more it is deleted and the service returns `404 account_not_found`. Bad credentials are checked before deactivation recovery.
5. On success, the service records `login_success`, updates the user's `lastLoginAt`, creates a fresh Redis session using the `rememberMe` lifetime, and maps the user to the public `SessionUser` shape.
6. The route sets the refresh and auth cookies and returns `200 OK` with `{ user }`.

**Success response:** `200`, body matching `authResponseSchema`, plus the refresh cookie and 30-minute auth cookie.

**Expected failures:** malformed body → schema validation error; unknown user or bad password → 401; pending account → 403 `account_pending`; suspended account → 423 `account_suspended`; expired deactivated account → 404 `account_not_found`. Login attempts are written to `loginEvent` with available request metadata and a failure reason on failures.

**FIXES**:

1. Repository searches should not exclude anything during search and if they find user status as `pending` they should return response as such so that my frontend can display some message (I will create this in frontend later, you handle backend), if user status is `suspended` do the same but with different error code and message so that it can also be properly displayed on frontend, and if user status is `deactivated` then check if `deactivated_date` input in database (this is missing in users table in prisma so add it with default as null and migrate properly to sql for postgres) is less than 30 days then proceed with user login and if more than 30 days then call another function that will remove that whole user from database and then return different error code and message saying that account doesn't exist.
2. Make sessions last for 7 days unless user selects the remember me for 30 days checkbox, and make the token return to user be valid for 30 min, so that on each page view and auth token is sent and check in redis, if it is the same but 30 mins have passed, and session is still valid (7 or 30 days), then make new 30min token and return in to user and allow it access.

## `POST /auth/logout`

**Purpose:** Revoke the current session and clear the browser's session cookie.

**Authentication:** Required by `preHandler: [app.requireAuth]`.

**Request body:** None.

**What happens:**

1. The authentication pre-handler must authorize the request before the handler runs.
2. The handler reads the token from the cookie named by `req.server.env.SESSION_COOKIE_NAME`.
3. If a token is present, it constructs the auth service and calls `logout(token)`. The service delegates to `SessionStore.revoke`, which hashes the token, deletes that session from Redis, and removes its hash from the user's session index when possible.
4. It clears both cookies using path `/` and redirects with HTTP `303` to `/`. If the handler reaches this point with no refresh token in the cookie, it skips revocation but still clears both cookies and redirects.

**Success response:** `303`, `Location: /`, with both cookies cleared. The route does not revoke all of a user's sessions—only the token supplied in the refresh cookie is revoked.

**FIXES**:

1. Redirect to homepage `/` after successful logout and session revocation from redis.

## `GET /auth/me`

**Purpose:** Return the authenticated user's public profile.

**Authentication:** Required by `preHandler: [app.requireAuth]`.

**Request body:** None.

**What happens:**

1. The handler reads `req.session`. If it is absent, it throws `401 Unauthorized` (the pre-handler is expected to establish this session for authenticated requests).
2. It calls `AuthService.me(session.userId)`.
3. The service looks up the user, throws 401 if the lookup returns no user, and otherwise maps the record to `SessionUser`.
4. The route returns `200 OK` with `{ user }`, validated against `meResponseSchema`.

**Important implementation issue:** `AuthService.me` currently calls `repo.findByIdentifier(userId)`, but `findByIdentifier` searches only by email or username; it does not search by user ID. Session `userId` is the user's ID (normally a UUID), and the username schema disallows UUID hyphens, so this lookup ordinarily finds no account and `/auth/me` will return 401 even for a valid session. The repository needs an ID-based lookup (for example, `findById`) and `me` should use it.

**Intended success response:** `200`, body matching `meResponseSchema` (`{ user: SessionUser }`). **Current likely behavior:** `401` because of the ID-versus-identifier lookup mismatch above.

**FIXES**:

1. Implement UUID findByIdentifier lookup in database instead of email/username.

## Supporting implementation map

- `../../../src/modules/auth/auth.routes.ts`: endpoint paths, schemas, auth pre-handlers, cookie setting/clearing, and HTTP response codes.
- `../../../src/modules/auth/auth.service.ts`: registration role checks, login verification and audit events, session creation/revocation, and public-user mapping.
- `../../../src/modules/auth/auth.repository.ts`: Prisma reads/writes; lowercases email lookups and creation; hashes registration passwords; records login events and `lastLoginAt`.
- `../../../src/modules/auth/auth.mapper.ts`: projects a Prisma user to `SessionUser` and re-exports `PUBLIC_SIGNUP_ROLES`.
- `../../../src/contracts/auth.ts`: Zod request and response schemas described above.
- `../../../src/lib/password.ts`: Argon2id hashing and password verification (verification errors return `false`).
- `../../../src/lib/session-store.ts`: Redis session creation, validation/idle refresh, and token revocation.
- `../../../src/lib/errors.ts` and `../../lib/prisma-errors.ts`: application HTTP errors and Prisma uniqueness/not-found translation.

## File-by-file change map

The paths below are relative to the backend `src/` directory. These are the exact implementation files to consider changing for behavior related to the four auth endpoints; the list describes change points, not a recommendation to modify every file.

### Core auth files

#### `modules/auth/auth.routes.ts`

Change this file when adjusting HTTP/API behavior:

- **Route definitions:** add, remove, or change the paths and HTTP methods for register, login, logout, and current-user lookup.
- **Request and response schemas:** select or revise the schemas attached to each route, and keep the declared status-code responses aligned with what the handler sends. The schema definitions themselves live in `contracts/auth.ts`.
- **Authentication gates:** add or remove `app.requireAuth` on routes that should be private or public.
- **Handler-to-service calls:** change which service method is invoked or which validated body/session data is passed to it.
- **Request metadata:** change whether IP address or user-agent information is sent to the service for registration/login.
- **Cookie behavior:** change when the session cookie is set or cleared, which configured cookie name is used, or cookie-clearing options. Cookie defaults/serialization are provided by server wiring outside this route file.
- **HTTP response behavior:** change success status codes, response body shape, or no-content behavior.
- **Route-level errors:** change explicit checks such as the missing-session `401` check in `/auth/me`; shared error classes are in `lib/errors.ts`.

#### `modules/auth/auth.service.ts`

Change this file when adjusting authentication business rules or orchestration:

- **Registration policy:** decide which roles may self-register and how duplicate-email conditions are handled before creation. The role list is defined in `lib/permissions.ts`; request constraints are in `contracts/auth.ts`.
- **Login lookup and decisions:** determine how missing credentials, inactive accounts, and incorrect passwords are handled, including which errors are returned.
- **Login audit flow:** choose when success/failure events are recorded and which failure reasons are supplied to the repository.
- **Last-login and session lifecycle:** change when `lastLoginAt` is updated, when a new session is created, or how logout revokes a session. Session storage mechanics live in `lib/session-store.ts`.
- **User response mapping:** change when service results are converted to public user data by `toSessionUser`; change the actual projected fields in `../../../src/modules/auth/auth.mapper.ts`.
- **Current-user lookup:** change how `me(userId)` retrieves a user. It currently calls `findByIdentifier` even though its argument is a session user ID; coordinate any correction with a suitable ID lookup in `../../../src/modules/auth/auth.repository.ts`.

#### `modules/auth/auth.repository.ts`

Change this file when adjusting the auth module's Prisma/database behavior:

- **Identifier/email lookups:** change email normalization, username matching, deactivated-user filtering, or included relations in `findByIdentifier` and `findByEmail`.
- **Registration persistence:** change which user fields are stored, initial account status, credential creation, or password-hash persistence in `createRegister`.
- **Additional lookup methods:** add an ID-based user lookup here if `AuthService.me` should fetch by session user ID; update the service to call it.
- **Login bookkeeping:** change the `lastLoginAt` update or the `loginEvent` fields, event types, and failure reasons.
- **Database error translation:** change how Prisma errors are caught/translated via `lib/prisma-errors.ts`; keep repository methods from exposing raw Prisma errors where translation is intended.
- **Password hashing integration:** this repository calls `hashPassword`; hashing algorithm/options live in `lib/password.ts`.

#### `modules/auth/auth.mapper.ts`

Change this file when adjusting the public user object returned from auth:

- **Exposed fields:** add, remove, or transform fields in `toSessionUser`. Avoid including credential data or password hashes in this public mapping.
- **Role/locale conversion:** revise the type conversions if the database and API role/locale types change; keep them consistent with `contracts/auth.ts` and `lib/permissions.ts`.
- **Signup-role re-export:** this file re-exports `PUBLIC_SIGNUP_ROLES`; the authoritative role list is in `lib/permissions.ts`, so change that source rather than duplicating the list here.

### Directly related supporting files

These are not among the four module files, but may be the correct target when a requested change concerns a shared contract or helper used by them:

- `contracts/auth.ts` — registration/login request validation, session-user response fields, and auth response schemas. Update this when changing accepted inputs or response contracts; keep route schemas and mapper output aligned.
- `lib/password.ts` — Argon2 hashing options and password verification behavior. Update this when changing password hashing policy or verification.
- `lib/permissions.ts` — canonical roles, public signup roles, and role/capability rules. Update this for role policy rather than hard-coding roles in routes or mapper.
- `lib/session-store.ts` — Redis session token generation, expiration/refresh, metadata, single-session revoke, and revoke-all behavior. Update this for session storage/lifetime changes.
- `lib/errors.ts` — shared application error classes, status codes, and error codes. Update or add an error type here when changing shared auth error semantics.
- `lib/prisma-errors.ts` — Prisma-to-application error conversion, including uniqueness and not-found handling.

## Change log

2026-12-14 22:29 CET | Registration validation and account fields | Restricted self-registration to `user` and `student`; added the approved email-domain allowlist and password complexity checks; added UUID v7 generation through the `uuid` package; preserved database defaults of `emailVerified: false` and `status: pending`; kept Argon2id password hashing; removed `displayName` from user profile and forum author contracts, mappings, and database operations.
2026-12-15 10:57 CET | Auth fixes implementation | Added username conflict checks and verification redirect registration, distinct pending/suspended/deactivated account handling, deactivation fields and additive migration, seven/30-day Redis sessions with 30-minute rotating auth tokens, ID-based `/auth/me`, single-session logout redirect, and enriched login audit metadata.
2026-12-15 17:52 CET | Auth refresh gap fixes | Allowed an active refresh session to issue a replacement auth token when the auth cookie is expired or absent, reject invalid supplied auth tokens, and set auth-cookie lifetime to 30 minutes on login and renewal; clarified the suspended-account message and code.
