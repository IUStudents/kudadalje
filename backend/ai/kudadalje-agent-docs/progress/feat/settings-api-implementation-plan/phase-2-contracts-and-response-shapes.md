## 4. Phase Two: Contracts And Response Shapes

### Phase Scope And Resolved Decisions

Contracts must represent the resolved product policy: submitted-language `bio` and `job`, pending email verification, hard-delete actions, unavailable two-factor status, and revoke-all behavior that includes the current session. `avatarUrl` remains the public API field, while storage details stay behind the selected cacheable public asset mechanism. The export contract describes a server-generated CSV of the authenticated user's permitted data, never a cross-user dump.

The frontend will load tab contracts lazily rather than depending on an aggregate response for the first render. Keep tab-specific response shapes stable so the client can cache each JSON response for 5 seconds and prefetch the next tab after 150 ms of hover.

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

### Phase Two Implementation Record

- Settings contracts are exported from `../../../../../src/contracts/users.ts` and keep the existing dashboard `profileSchema` separate from the tab-specific settings profile response.
- Omitted patch fields mean unchanged values. Explicit `null` clears nullable profile or pending-email values; empty nullable text is normalized to `null`. Notification times do not accept `null`.
- Profile links use zero-based contiguous positions, reject duplicate positions, reject empty URLs, and expose only `position`, `serviceKey`, and `href`.
- Profile and account responses expose only safe fields. Security sessions use a public opaque ID and omit raw cookies, token hashes, and IP addresses; two-factor is explicitly unavailable in this delivery.
- The aggregate response is available as a typed optimization, while tab-specific responses remain the canonical lazy-loading shapes. Action contracts cover one-session revoke, revoke-all including the current session, password changes, and email-change verification.
- Patch errors use stable categories for validation, conflict, unauthorized, forbidden, and not-found results. Email verification state is represented explicitly through `pendingEmail`, not inferred from the current email string.

