# Shared Scope And Decisions

The detailed implementation tasks are split into the seven phase files linked from the repository-level [settings API index](../settings-api-implementation-plan.md). The original source document remains at [`source-plan.md`](source-plan.md).

The phase documents use the following shared rules:

- Settings data is always owner-scoped through `req.principal.userId`.
- The four tabs are Profile, Account, Security, and Notifications.
- User-authored `bio` and `job` values remain in the language submitted by the user.
- Email changes require verification before replacing the current email.
- Account deletion is hard deletion; two-factor authentication remains an unavailable preview.
- “Log out everywhere” revokes the current session and every other active session.
- Export is a server-generated CSV of the authenticated user's permitted data.
- Tabs load lazily, prefetch after 150 ms of hover, use `tab=...` in the URL, and cache JSON for 5 seconds.

Avatar storage decision: the requested preference is a cacheable public frontend asset, exposed through `avatarUrl`. Validate that the deployment can write to the frontend `public` directory; otherwise use public object storage/CDN while keeping the same API field.

## Original Shared Scope And Decisions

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

