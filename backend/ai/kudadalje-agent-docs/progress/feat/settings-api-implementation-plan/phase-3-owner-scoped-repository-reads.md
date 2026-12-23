## 5. Phase Three: Owner-Scoped Repository Reads

### Phase Scope And Resolved Decisions

Read methods must enforce the owner boundary for every settings tab and for the CSV export. Profile reads return submitted-language text and the safe `avatarUrl`; account reads expose pending-email state without replacing the current email early; security reads report two-factor as unavailable and mark the current session without exposing its raw identifier. Session queries must support the policy that revoke-all includes the current session, while the ordinary one-session action cannot revoke the current session accidentally.

The repository must select only permitted fields and keep export reads bounded to the authenticated user's data. Lazy tab loading is a frontend concern, so per-tab repository methods remain required even if an aggregate read is retained for another caller.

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

## Implementation Notes

- `UsersRepository.findProfileSettings` reads only safe profile columns from `User` and active `UserProfileLink` rows, ordered by position. Inactive link services are filtered through the relation predicate.
- `UsersRepository.findAccountSettings` reads account state from `User` and checks password presence through a `UserCredential` existence select that excludes `passwordHash`; email verification tokens are never queried.
- `UsersRepository.findNotificationSettings` reads `User.timeZone` and the owner's `UserNotificationSettings` row, returning explicit defaults when the row is absent.
- `UsersRepository.findSecuritySettings` reads owner-only `LoginEvent` metadata with a 30-row limit and excludes failed events, attempted identifiers, token hashes, and other secret-bearing fields.
- Active sessions remain Redis-backed. `SessionStore` prunes expired sorted-set members, skips revoked hashes whose records are gone, returns only bounded hashed identities, and tracks `lastActivityAt` for settings display. The raw cookie token is never included in `SessionData`.

