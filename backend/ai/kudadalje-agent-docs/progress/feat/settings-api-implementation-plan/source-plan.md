# Settings API Implementation Plan

## 1. Scope And Current State

This plan connects the authenticated user's settings page to PostgreSQL through the Fastify users module.

The settings page has four tabs: Profile, Account, Security, and Notifications.

The current components read and write a demo account from `useDemoSession`.

The backend already has owner-scoped `GET /api/users/me` and `PATCH /api/users/me` routes.

The existing profile patch is too narrow for the settings page and does not include links, visibility, or notifications.

The existing `GET /api/users/me` response is the dashboard response, not a tab-specific settings response.

The implementation should keep settings responses owner-scoped through `req.principal.userId`.

No route may accept a user ID from the client for these settings operations.

The route prefix is expected to remain `/api/users`, matching the existing users module.

The API should return only fields needed by the active settings tab.

Password hashes, two-factor secrets, recovery-code hashes, and raw session identifiers must never be returned.

The frontend locale URL remains separate from the persisted `User.locale` preference.

The profile tab currently uses `bio` and `job` as bilingual demo objects, but the Prisma schema stores each as one string.

The implementation must choose whether those fields are one user-authored string or receive a new translation table.

The current schema already supports first name, last name, avatar URL, bio, locale, time zone, job, employer, name prefix, professional title, visibility, and profile links.

The current schema already has `UserNotificationSettings` with all notification fields rendered by the tab.

The current schema already has `LoginEvent`, which can provide recent login history.

The current schema has no explicit persisted user-session model visible in the named schema file.

The current schema has no explicit two-factor model visible in the named schema file.

The current Account tab includes email, visibility, password, export, deactivate, and delete actions.

The current Security tab includes two-factor setup previews, active sessions, recent login history, and revoke actions.

The current Security tab has no Save button, so it should not receive a meaningless no-op PATCH.

Security mutations should be action endpoints because they rotate secrets or revoke credentials rather than patch ordinary preferences.

The required outcome is one implementation sequence, not four independent implementations.

Every write must validate the body before touching Prisma.

Every write must update only fields supplied by the client, except a deliberate full replacement of the profile-links array.

Every write must return a safe, normalized response that the frontend can use to replace its local draft.

The plan below uses small implementation tasks, but all tasks belong to one settings API delivery.

## 2. Decisions Required Before Implementation

### Task 1: Confirm Product Decisions And API Ownership

1. Confirm whether `bio` and `job` are one shared user-authored value or separate Bosnian and English values.
2. Recommended first version: store one string in `User.bio` and `User.job`, preserving the user's submitted language.
3. If separate translations are required, add a dedicated user-profile-text model instead of storing a JSON object in a scalar column.
4. Confirm whether changing an email immediately changes `User.email` or starts an email-verification flow.
5. Recommended behavior: PATCH account accepts a requested email, stores it only after verification, and returns a pending-email state.
6. The existing `emailVerified` flag is not sufficient to safely hold both the old and pending email.
7. Add a pending-email field and an email-change token model if email verification is required.
8. Confirm whether password changes belong under Account or Security in the UI.
9. Recommended behavior: keep the Account button but implement a dedicated password action route under users settings.
10. The password action must require the current password unless the account is completing a verified recovery flow.
11. Confirm whether “delete” means immediate hard deletion or a reversible deactivation period.
12. Recommended behavior: implement soft deletion first using status and deactivation fields, then add an asynchronous hard-delete policy later.
13. A hard delete is risky because questions, replies, audit records, and login events have nullable or restrictive user relations.
14. Confirm whether the user can revoke the current session from the session list.
15. Recommended behavior: allow current-session revocation only through logout, while other sessions use a revoke action.
16. Confirm whether two-factor authentication is in the first delivery or remains a disabled preview.
17. If it remains preview-only, Security GET should report an explicit unavailable state and no two-factor PATCH should be added.
18. If it is first-delivery scope, add setup, verification, disable, and recovery-code flows separately from tab preference updates.
19. Confirm whether avatar files are stored as data URLs, object-storage URLs, or an existing media service URL.
20. Recommended behavior: keep the API field as `avatarUrl` and make the upload/storage mechanism a separate dependency.
21. The API must reject oversized data URLs if the backend does not have object storage.
22. Confirm whether the profile-links list is replaced atomically on every profile save.
23. Recommended behavior: send the complete normalized list and replace rows in one transaction.
24. Confirm whether empty links are omitted by the frontend or rejected by the backend.
25. Recommended behavior: reject empty URLs and duplicate positions, while allowing an empty list.
26. Confirm whether account export is part of this API delivery or can remain a client-only preview.
27. Recommended behavior: add a server export endpoint because client-only export cannot include private database data reliably.
28. Confirm whether notification settings are created during registration or lazily on the first settings write.
29. Recommended behavior: support both by reading defaults when no row exists and using an upsert on PATCH.
30. Confirm whether the timezone must be an IANA timezone validated against a server allowlist.
31. Recommended behavior: validate against `Intl.supportedValuesOf("timeZone")` or an equivalent maintained list.
32. Confirm whether visibility values remain exactly `public` and `members`.
33. The current Prisma enum supports those two values and should be reused without introducing duplicate string enums.
34. Confirm whether the API should expose an aggregate settings GET for the initial page load.
35. Recommended behavior: add `GET /api/users/me/settings` plus tab-specific GET routes for lazy refresh and isolation.
36. The frontend can initially fetch the aggregate response and refetch a tab after a successful PATCH.
37. Confirm whether PATCH responses should include the complete tab or only `{ updated: true }`.
38. Recommended behavior: return the complete normalized tab so the client can reconcile server defaults and transformations.
39. These decisions must be recorded in the implementation issue before schema migration work begins.
40. If no answer is provided, use the recommended behavior and clearly mark the assumption in the PR description.
41. Deliverable: a written decision record for all unresolved account, security, and storage choices.
42. Deliverable: a route ownership decision for settings actions versus existing auth routes.
43. Deliverable: a clear first-release boundary for two-factor, email verification, and hard deletion.
44. Deliverable: a field-level decision for submitted-language profile text.
45. Deliverable: a decision on aggregate loading versus lazy tab loading.
46. Deliverable: a decision on server export scope and retention.
47. Deliverable: a decision on current-session behavior for revoke-all.
48. Deliverable: answers recorded before migration work starts.
49. Exit condition: implementation agents can proceed without guessing product policy.

## 3. Phase One: Data Model And Persistence Foundation

### Task 2: Align Prisma Models With Settings Requirements

1. Review `User` fields against the exact profile form names.
2. Map `first` to `firstName` and `last` to `lastName`.
3. Map `bio` to `User.bio` as one submitted string unless the translation decision changes.
4. Map `job` to `User.job` and `workplace` to `User.employer`.
5. Map `prefix` to `User.namePrefix`.
6. Map `title` to `User.professionalTitle`.
7. Map `photo` to `User.avatarUrl`.
8. Map `language` to `User.locale` using the existing `Locale` relation.
9. Map `zone` to `User.timeZone`.
10. Keep username and role read-only in the settings API.
11. Keep display name server-controlled and recompute it from the accepted name fields.
12. Decide the display-name formatting rule once and reuse it in repository and public-profile responses.
13. Use `UserProfileVisibility` for Account visibility rather than adding a second visibility column.
14. Use `UserProfileLink` rows for the links editor.
15. Include `UserProfileLinkService` validation so inactive or unknown service keys cannot be stored.
16. Preserve link positions as stable small integers starting at zero or one, then document the convention.
17. Ensure the composite key `(userId, position)` remains the source of ordering.
18. Use `UserNotificationSettings` for all notification controls currently rendered.
19. Confirm that the notification category list matches the Prisma columns exactly: logins, updates, marketing, mentions, and universities.
20. Add a unique or check constraint for valid five-character time values if the existing migration does not already enforce it.
21. Validate time ordering at the API layer because quiet hours may intentionally cross midnight.
22. Do not add a new timezone column because `User.timeZone` already exists.
23. Add a pending-email column if the confirmed email-change flow needs to preserve the old email.
24. Add an email-change token model with a hashed token, expiry, consumed timestamp, and invalidation timestamp if required.
25. Never store a raw email-change token in the database.
26. Add a user-session model if the current authentication implementation does not already persist sessions elsewhere.
27. Recommended session fields are hashed session ID, user ID, created time, last-seen time, expiry time, revoked time, IP, user agent, browser, OS, device type, country, and city.
28. Add an index on `(userId, revokedAt, lastSeenAt)` for the Security tab query.
29. Add a two-factor model only if two-factor is included in the first implementation.
30. Recommended two-factor fields are user ID, encrypted secret, enabled time, confirmed time, and disabled time.
31. Store recovery codes as individually hashed rows with consumed timestamps rather than a plaintext array.
32. Do not expose encrypted secrets or recovery-code hashes in any settings response.
33. Reuse `LoginEvent` for the recent history list and filter it to successful login events unless product requirements say otherwise.
34. Add `deletedAt` only if the team needs a separate deletion lifecycle from `isDeactivated`.
35. Otherwise use the existing `status`, `isDeactivated`, and `deactivatedDate` fields for the first soft-delete implementation.
36. Write a Prisma migration for every new field or model; do not modify generated client output manually.
37. Add migration indexes for owner-scoped reads before implementing repository methods.
38. Add seed or registration defaults for notification settings if the product wants every user to have an explicit row.
39. Ensure migrations preserve existing accounts and do not make new non-null fields impossible for old rows.
40. Regenerate Prisma client after migration and inspect generated types before writing repository code.
41. Record the final schema decision in the plan's open-decision section and in the backend tracker.
42. Deliverable: a migration plan listing each new column, table, index, default, and rollback concern.
43. Deliverable: a final mapping from every UI field to an existing or newly added database field.
44. Deliverable: migration-safe defaults for existing users and notification rows.
45. Deliverable: generated Prisma types that expose the intended relations and nullable states.
46. Deliverable: an owner-scoped index plan for settings reads and security session lookups.
47. Deliverable: a data-retention note for login events, sessions, tokens, and deleted accounts.
48. Deliverable: migration review notes for restrictive and nullable user relations.
49. Exit condition: the database can represent every approved setting without storing secrets in user-facing rows.

## 4. Phase Two: Contracts And Response Shapes

### Task 3: Define Zod Contracts For Aggregate And Tab APIs

1. Add settings contracts under the users contracts area, reusing existing locale and common validation schemas.
2. Define a safe profile response containing username, role, first name, last name, avatar URL, bio, job, workplace, prefix, title, locale, time zone, and links.
3. Return links as ordered objects with `position`, `serviceKey`, and `href`.
4. Do not return internal service names unless the frontend needs them for labels.
5. If labels are needed, return the stable service key and let the frontend use its localized dictionary.
6. Define a profile PATCH body with all fields optional so unchanged fields are not overwritten.
7. Treat `links` as an optional complete replacement array rather than a partial per-position patch.
8. Validate first and last names as trimmed, non-empty strings with the existing UI limits.
9. Validate bio, job, and workplace lengths using the same or stricter backend limits as the frontend.
10. Validate title and prefix against allowlists or database-supported values.
11. Validate locale with `localeSchema` and require an enabled locale in the service layer.
12. Validate time zone as a supported IANA timezone.
13. Validate avatar URL or data URL according to the selected storage strategy.
14. Define an account response containing email, email verification state, visibility, account status, deactivation state, and created time.
15. Do not include password state beyond a boolean such as `hasPassword` if the UI needs it.
16. Define an account PATCH body with optional visibility and optional requested email.
17. Keep password changes out of the generic account PATCH body to avoid accidental logging or broad update handling.
18. Define a notifications response matching every persisted notification column and the effective time zone.
19. Define a notifications PATCH body with optional booleans and optional `from` and `until` values.
20. Validate times as `HH:mm` and reject malformed values before Prisma.
21. Define a security response with sanitized sessions, recent login events, two-factor status, and feature availability.
22. A session response may include a stable public session ID, device label, location, IP if policy allows it, last activity, created time, and current flag.
23. Never expose the raw session cookie or the hashed session identifier.
24. A login-history response may include event time, device, location, event type, and success state.
25. Define an aggregate settings response with `profile`, `account`, `security`, and `notifications` objects.
26. Keep the aggregate response shape identical to the individual tab response shapes.
27. Define a common PATCH error shape for validation, conflict, unauthorized, forbidden, and not-found cases.
28. Use generic email conflict errors to avoid account enumeration where appropriate.
29. Define action contracts for revoke-one-session and revoke-all-sessions.
30. Define a password-change contract with current password, new password, and optional session-revocation choice.
31. Define email verification contracts separately if email changes require verification.
32. Define two-factor setup and confirmation contracts separately if two-factor is included.
33. Keep route response schemas explicit so Fastify strips accidental Prisma fields.
34. Add contract examples or comments for null versus omitted values.
35. Decide whether clearing a nullable field uses `null` or an omitted field; use one convention consistently.
36. Recommended convention: omitted means unchanged, explicit `null` means clear, and empty strings are normalized to null where allowed.
37. Ensure the response contract represents defaults when notification rows do not yet exist.
38. Ensure contract names distinguish dashboard profile responses from settings profile responses.
39. Update route imports only after contracts compile against generated Prisma types.
40. Add focused contract tests for invalid links, duplicate links, invalid timezone, invalid locale, malformed time, and forbidden fields.
41. Define whether the aggregate response is required or an optimization over tab-specific reads.
42. Keep public response names stable even if Prisma field names use snake-case database mappings.
43. Add explicit schemas for empty notification defaults and absent optional profile fields.
44. Add explicit schemas for pending email state so the frontend does not infer it from email strings.
45. Add explicit schemas for session identifiers that are safe to place in URLs or buttons.
46. Add explicit schemas for action acknowledgements and session invalidation results.
47. Document which errors are generic for enumeration resistance and which errors are field-specific.
48. Deliverable: contracts are reviewable independently from repository implementation.
49. Exit condition: all route inputs and outputs are typed, validated, and redacted before handler code is written.

## 5. Phase Three: Owner-Scoped Repository Reads

### Task 4: Implement Settings Read Queries In UsersRepository

1. Keep `UsersRepository` as the only users-module class that touches Prisma.
2. Add one read method per tab and one aggregate method if the aggregate GET is approved.
3. Every method must receive `userId` from the authenticated principal.
4. Never accept a user ID from request query, params, or body.
5. Use `select` objects instead of returning complete Prisma `User` records.
6. `findProfileSettings` should select the editable profile fields, username, role, and locale relation only when needed.
7. Include `profileLinks` ordered by position and select only position, service key, and href.
8. Validate or filter link services through a relation select so inactive services can be handled deliberately.
9. `findAccountSettings` should select email, email verification, visibility, status, deactivation state, created time, and pending email if added.
10. Do not include `userCredentials` in any settings read query.
11. Do not include email verification tokens in any settings read query.
12. `findNotificationSettings` should use `findUnique` by user ID and return schema defaults if no row exists.
13. Prefer an explicit default object in the service mapper over silently returning null to the frontend.
14. `findSecuritySettings` should read active sessions from the session model, excluding revoked and expired rows unless needed for audit display.
15. Mark the current session using the authenticated session context without exposing the raw session ID.
16. If the current principal does not carry a session ID, add a safe internal session identity to the request context before implementing this read.
17. Read recent `LoginEvent` rows for the owner only, ordered newest first.
18. Filter the history window in the query, not after loading an unbounded list.
19. Limit the history response to a defined count, such as the latest 20 or 30 events.
20. Filter failed login events unless the product explicitly wants users to see attempts against their account.
21. If failed events are shown, sanitize attempted identifiers and never expose another user's data.
22. Read only two-factor metadata such as enabled and confirmed state.
23. Do not select encrypted secret or recovery code columns even inside the repository.
24. Implement an aggregate query with a Prisma transaction or parallel promises only if it improves initial page performance.
25. Keep per-tab methods available because the frontend can refetch one tab after a save.
26. Map enum values and nullable values into stable API values in the service or mapper layer.
27. Convert Prisma `Date` values to the API's chosen ISO representation through the existing response serialization conventions.
28. Normalize missing notification rows to the same response as a default row.
29. Ensure every query naturally returns null or a controlled not-found result for a deleted user.
30. Do not use `findFirst` without an owner predicate for any settings query.
31. Add repository-level tests that create two users and prove user A cannot read user B settings.
32. Add tests for missing notification settings and missing profile links.
33. Add tests for revoked, expired, and current sessions.
34. Add tests proving password and token fields are absent from serialized responses.
35. Add query indexes before performance tests if the tables can grow beyond demo size.
36. Keep dashboard queries unchanged unless they need the new safe profile mapper.
37. Reuse `toAppError` for Prisma unique and foreign-key errors where appropriate.
38. Return a domain-safe not-found error rather than leaking a Prisma error message.
39. Document which data is read from `User`, `UserProfileLink`, `UserNotificationSettings`, `LoginEvent`, and any new security tables.
40. Verify all reads are compatible with deactivated-account policy before exposing them to the route layer.
41. Keep read mappers deterministic so identical database state produces identical API output.
42. Avoid loading unrelated dashboard posts, replies, bookmarks, or quiz results in settings tab queries.
43. Define maximum row counts for links, sessions, and login history at the query boundary.
44. Use stable ordering for links, sessions, and history so frontend renders do not reorder unexpectedly.
45. Test a user with no links, no notification row, no sessions, and no login events.
46. Test a user with multiple links and multiple sessions to verify ordering and filtering.
47. Test a deactivated user to confirm the repository returns the policy-approved result.
48. Deliverable: repository read methods return domain-safe records ready for service mapping.
49. Exit condition: no settings GET can cross the owner boundary or leak a secret-bearing relation.

## 6. Phase Four: Repository Updates And Transactions

### Task 5: Implement Partial PATCH Writes And Settings Actions

1. Add one repository update method per tab, plus explicit action methods for password, sessions, email verification, and account lifecycle.
2. Build Prisma `data` objects conditionally from defined body fields.
3. Never pass an unvalidated request body directly to Prisma.
4. Use `updateMany` with `where: { id: userId }` when an ownership check and affected-row check are useful.
5. Use `update` when the user must exist and Prisma error mapping is already standardized.
6. Profile update should trim names and text fields before persistence.
7. Profile update should recompute `displayName` from the normalized name fields.
8. Profile update should map empty optional values to null consistently.
9. Profile update should update locale and time zone only when supplied.
10. Profile update should replace profile links only when `links` is supplied.
11. Replace links inside one transaction so a failure cannot leave a partial list.
12. Validate every link service key against active `UserProfileLinkService` rows before deleting existing links.
13. Enforce the maximum of three links in the contract and repository guard.
14. Enforce unique positions and normalize positions server-side rather than trusting client indexes.
15. Account PATCH should update visibility independently of email changes.
16. Account email changes should use a dedicated transactional method if verification is required.
17. Email change should check uniqueness without disclosing whether an account belongs to another user.
18. Email change should invalidate older pending email tokens for the same owner.
19. Email change should create a hashed, expiring token and trigger delivery through the existing mail boundary.
20. Only verification should replace `User.email` and set `emailVerified` according to policy.
21. Password changes must verify the current hash before replacing it.
22. Password changes must hash the new password with the project's approved password algorithm.
23. Password changes should revoke other sessions by default or according to an explicit safe policy.
24. Notification PATCH should use `upsert` keyed by `userId` so first save and later saves share one path.
25. Notification PATCH should preserve omitted values and update only supplied booleans or times.
26. Notification PATCH should keep dependent category flags stored even when global notifications are disabled.
27. Quiet-hour validation should reject equal times only when quiet hours are enabled, matching the current UI rule.
28. Session revoke-one should verify both `sessionId` ownership and non-revoked state.
29. Session revoke-all should revoke every other active session and optionally retain the current one.
30. Current-session logout should continue through the auth logout route so cookies are cleared correctly.
31. Account deactivation should set deactivation fields, revoke sessions, and prevent future authenticated access.
32. Account deletion should follow the confirmed soft-delete or hard-delete policy and be transactionally auditable.
33. Export should read all owner-only data in a bounded transaction or dedicated export query.
34. Export must exclude credential hashes, session secrets, token hashes, and internal moderation data.
35. Add audit log entries for email change request, password change, session revocation, deactivation, deletion, and two-factor changes.
36. Audit entries must record the authenticated actor and affected user without storing secrets.
37. Return the normalized updated tab from each PATCH repository/service flow.
38. Handle concurrent writes with `updatedAt` or an explicit version precondition if the product needs conflict detection.
39. Add transaction tests for link replacement, notification upsert, session revocation, and account lifecycle.
40. Add negative tests proving a user cannot update another user's profile, links, notifications, sessions, or lifecycle state.
41. Ensure all Prisma errors are converted through the existing application error mapping before they reach Fastify.
42. Keep each transaction as small as possible and avoid network calls inside Prisma transactions.
43. Make email delivery, audit logging, and session revocation ordering explicit for every action.
44. Define what the client receives when a write succeeds but a notification or email side effect is delayed.
45. Ensure retries do not duplicate links, tokens, audit entries, or account lifecycle transitions.
46. Add idempotency expectations for revoke-all, deactivate, and email-change requests.
47. Confirm all writes update only the authenticated owner and never trust client-supplied ownership fields.
48. Deliverable: repository update methods have transaction boundaries and failure behavior documented.
49. Exit condition: each approved PATCH or action is atomic, partial, owner-scoped, and safe to retry.

## 7. Phase Five: Fastify Routes And Authorization

### Task 6: Expose Tab GET/PATCH Routes And Security Actions

1. Keep every route in `../../../../../src/modules/users/users.routes.ts` under `app.requireAuth`.
2. Use `req.principal.userId` as the only owner identifier.
3. Add `GET /me/settings` for the aggregate settings payload if the product decision approves it.
4. Add `GET /me/settings/profile` returning only the profile settings response.
5. Add `PATCH /me/settings/profile` accepting only the profile patch contract.
6. Add `GET /me/settings/account` returning only account settings data.
7. Add `PATCH /me/settings/account` accepting visibility and any approved email request fields.
8. Add `GET /me/settings/security` returning sanitized sessions, login history, and two-factor metadata.
9. Do not add a generic Security PATCH unless a confirmed persisted security preference exists.
10. Add `GET /me/settings/notifications` returning notification defaults or stored values.
11. Add `PATCH /me/settings/notifications` accepting only notification fields.
12. Return the full normalized tab after every PATCH.
13. Keep route handlers thin: authenticate, instantiate service, call a method, return the result.
14. Put validation in Zod schemas and business rules in the service or repository boundary already used by the module.
15. Add `POST /me/settings/security/sessions/:sessionId/revoke` for one non-current session.
16. Add `POST /me/settings/security/sessions/revoke-all` for all other sessions.
17. Add a password-change action route under the settings namespace using a dedicated body contract.
18. Add email verification routes under the existing auth ownership if token delivery and verification already belong there.
19. Add two-factor setup and confirmation routes only if two-factor is approved for this release.
20. Add `POST /me/settings/account/deactivate` as a confirmed action rather than allowing it in a normal PATCH body.
21. Add `DELETE /me/settings/account` only if the confirmed policy is hard deletion; otherwise use a soft-delete action route.
22. Add `GET /me/settings/export` or `GET /me/export` for server-generated owner data if export is included.
23. Use response schemas for all new endpoints, including action acknowledgements.
24. Return 401 for missing authentication before any user lookup.
25. Return 404 or the existing safe account error for a principal whose user no longer exists.
26. Return 409 for email conflicts or optimistic concurrency conflicts where appropriate.
27. Return 422 for body validation failures through the existing Fastify Zod integration.
28. Avoid returning raw Prisma errors, password verification details, token state, or account-enumeration signals.
29. Add route tests for each endpoint with guest, owner, and second-user cases.
30. Add tests for malformed payloads and forbidden fields such as `id`, `role`, `username`, and `passwordHash`.
31. Add tests proving PATCH with one field leaves all other fields unchanged.
32. Add tests proving an empty links array clears links atomically.
33. Add tests proving notification PATCH creates a row when missing.
34. Add tests proving session action routes cannot revoke another user's session by guessing its public ID.
35. Ensure current-session behavior is explicit and consistent with auth logout.
36. Update API documentation or generated route metadata with request and response examples.
37. Keep existing `GET /me` and `PATCH /me` compatibility unless the frontend migration intentionally replaces them.
38. If existing `PATCH /me` overlaps with profile settings, either delegate to the same service method or clearly limit each contract.
39. Record route names and deprecation decisions in the backend tracker.
40. Do not run backend checks automatically under the backend guide unless the implementation task explicitly requests them.
41. Keep handler status codes consistent across tab PATCH routes.
42. Ensure action routes return enough information for the frontend to update or invalidate its cache.
43. Ensure route schemas reject unknown fields if the project's Zod configuration supports strict objects.
44. Ensure all security action routes require authentication before parsing sensitive business state.
45. Add request identifiers to audit metadata where the application already provides them.
46. Document which routes clear cookies, which revoke sessions, and which only update database state.
47. Confirm route registration order does not let dynamic session IDs collide with static action paths.
48. Deliverable: users.routes.ts exposes the approved settings surface with consistent auth and errors.
49. Exit condition: the API can be exercised end-to-end without direct repository access from the frontend.

## 8. Phase Six: Frontend Settings Integration

### Task 7: Replace Demo Session Reads And Writes With API Calls

1. Add a typed API client or query helper that uses the authenticated session credentials.
2. Keep `SettingsPage` responsible for loading authentication state and selecting the active tab.
3. Replace `useDemoSession().account` as the source of truth with the settings API response.
4. Fetch the aggregate settings response once or fetch the active tab lazily according to the backend decision.
5. Preserve the existing mobile select and desktop tab behavior in `AccountSections`.
6. Do not alter tab semantics merely to integrate data fetching.
7. Pass a typed settings slice and an `onSaved` callback into each tab component.
8. Initialize each draft from server data only when the tab data changes, avoiding draft resets while typing.
9. Use a query cache keyed by the authenticated user and settings tab.
10. Invalidate or replace only the affected tab after a successful PATCH.
11. Profile submit should send only changed fields or the explicitly normalized profile patch.
12. Profile submit should send the complete links array only when links changed or when the contract requires full replacement.
13. Keep client validation for immediate feedback, but treat backend validation as authoritative.
14. Map server field errors to the existing `ErrorSlot` components.
15. Display a localized success state only after the server confirms the save.
16. Preserve unsaved drafts when switching tabs unless the user explicitly resets or the product requires a warning.
17. Profile fields should map `workplace` to the backend's `employer` field.
18. Profile fields should map `photo` to `avatarUrl`.
19. Profile fields should use one string for bio and job unless the translation decision adds a separate model.
20. Profile language changes should persist `User.locale` but should not silently rewrite the current frontend URL.
21. Account visibility should use the backend enum values without client-only aliases.
22. Account email UI should show pending-verification state if the backend does not change email immediately.
23. Password change should open a real form dialog with current password and new password fields.
24. Account export should request the server export and download the returned JSON rather than assembling demo-only data.
25. Deactivate and delete actions should call confirmed action endpoints and handle session invalidation.
26. Security should load real sessions and login history from the security GET response.
27. Security session revoke buttons should call the revoke action and refetch the security tab.
28. Security revoke-all should clearly distinguish retaining the current session from logging out everywhere.
29. Keep two-factor buttons disabled or marked unavailable until the backend flow is implemented.
30. Do not display fabricated IP, device, city, or login-history data after API integration.
31. Notification form should initialize from server defaults and send only notification fields.
32. Preserve the existing quiet-hour validation and add server-error handling for invalid times.
33. Handle 401 responses by clearing the local query cache and navigating to the localized login route.
34. Handle 409 email conflicts with a localized non-enumerating message.
35. Handle network failures without marking the form as saved.
36. Disable Save while the mutation is in flight and prevent duplicate submissions.
37. Ensure the current locale is used only for labels and formatting, not as an authorization input.
38. Remove demo-only imports and session mutations from settings components after the API path is stable.
39. Update localized settings text for loading, save success, save failure, email pending, unavailable security features, and session errors in Bosnian and English.
40. Keep `AccountSections` generic unless a loading or unsaved-state indicator is genuinely needed at the tab container level.
41. Test the settings page at 360px, desktop tab widths, keyboard navigation, and screen-reader tab semantics after integration.
42. Add a per-tab loading state that does not blank unrelated tabs unnecessarily.
43. Add a per-tab error state with retry behavior for failed GET requests.
44. Preserve server response data after a successful save while keeping the active tab selected.
45. Make account lifecycle actions clear cached private data before navigation.
46. Ensure export downloads a server response with the correct filename and content type.
47. Verify all API calls use the same credential and CSRF policy as existing authenticated requests.
48. Verify the UI never renders a stale demo account while the API request is pending.
49. Deliverable: settings components use database-backed data and mutations for every approved control.
50. Exit condition: refreshing the page restores the saved database values for the authenticated user only.

## 9. Phase Seven: Verification And Rollout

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
