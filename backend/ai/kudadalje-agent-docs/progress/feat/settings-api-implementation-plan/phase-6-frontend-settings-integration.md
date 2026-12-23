## 8. Phase Six: Frontend Settings Integration

### Phase Scope And Resolved Decisions

Replace `useDemoSession` settings data with typed, authenticated tab requests. Load only the active tab initially; after 150 ms of hover, prefetch the other tab; keep `tab=...` in the URL; and cache successful JSON for 5 seconds in TanStack Query. Preserve drafts while typing and replace only the saved tab after a successful mutation.

Render `bio` and `job` as single submitted-language strings, show pending email verification state, keep two-factor controls disabled/unavailable, and make log-out-everywhere clear local private data and navigate through the login flow because the current session is revoked. Export should download the server-generated CSV. Keep `avatarUrl` stable; public object storage/CDN is preferred if writing to the frontend `public` directory is not supported by deployment, while the image remains publicly cacheable.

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

