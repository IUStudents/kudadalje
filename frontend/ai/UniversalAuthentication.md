# Universal authentication guide for KudaDalje

**Start with `useAuth()`.** Every route already participates in the shared session check. A new page only needs to decide what guests can see, which actions require a signed-in user, and when to load private data.

Sections 1–3 describe the current frontend. Sections 4–7 give the implementation plan and verification checklist for other pages. The proposed `RequireAuth` component and example UI components are illustrative.

## 1. Where authentication happens

```text
QueryClientProvider
└── AuthProvider ── check() ── getCurrentUser() ── GET /api/auth/me
    └── DemoSessionProvider
        └── Outlet
            ├── Public pages and Header
            ├── AuthPage
            ├── DashboardPage
            └── Other routes
```

| Source | Responsibility |
| --- | --- |
| [Root route](../src/routes/__root.tsx) | Wraps all routes in the query and session providers. |
| [auth.tsx](../src/lib/auth.tsx) | Owns the session, schedules checks and exposes `useAuth()`. |
| [api.ts](../src/lib/api.ts) | Sends browser requests, validates the session user and maps HTTP errors. |
| [AuthPage.tsx](../src/components/auth/AuthPage.tsx) | Handles login, registration, form feedback and redirects. |
| [Header.tsx](../src/components/header/Header.tsx) | Shows the account menu, guest links, loading state or retry control. |
| [DashboardPage.tsx](../src/components/profile/DashboardPage.tsx) | Demonstrates how to protect a page and load private data. |

## 2. How the session check works

1. **Initialize.** During server rendering the session starts as `{ status: "loading", user: null }`. The browser API client runs after hydration. Keep private requests out of server-rendered route loaders that use this browser client.
2. **Trigger a check.** The provider checks on mount, on resolved navigation and when the window regains focus. When only the search string changes on the same previously verified dashboard or settings path, it carries verification to the new location key without another session request. A retry button can call `refreshSession()`. Reading `useAuth()` or re-rendering a component creates no extra request.
3. **Identify the navigation.** The provider combines the history entry's `__TSR_key` and the URL. It records which location received the latest accepted result.
4. **Fetch the session.** TanStack Query shares concurrent requests under `["auth", "me"]`. The provider passes an abort signal to `getCurrentUser()`.
5. **Send cookies.** The browser requests `GET /api/auth/me` with `credentials: "include"` and `cache: "no-store"`. The server checks the session cookies. The client validates the returned `user` object.
6. **Apply the latest result.** A revision counter prevents superseded checks from overwriting newer state. Losing the user or changing accounts clears the dashboard profile cache.

The provider already uses this query in [auth.tsx](../src/lib/auth.tsx). Keep it centralized.

```tsx
const { user } = await client.query({
    queryKey: sessionKey,
    queryFn: ({ signal }) => getCurrentUser(signal),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    networkMode: "always",
});
```

The next check treats a completed result as stale. Inactive session queries are eligible for immediate removal. Requests can start even when the browser reports that it is offline, and automatic retries are disabled.

| Result | `status` | `user` | Protected page behavior |
| --- | --- | --- | --- |
| Initial check pending | `loading` | `null` | Show loading UI. |
| Valid `200 { user }` | `authenticated` | `AuthUser` | Show the page once the current location is verified. |
| `401` | `guest` | `null` | Redirect to localized login. |
| Network failure, invalid response or other HTTP error | `error` | `null` | Show a session retry control. |

### What verified means

`verified` is the result of `checkedKey === currentKey`. On navigation, the provider can still hold the previous user while the new location awaits its check. Gate private content on **both `verified` and `user`**. A guest or error result can also be verified. A focus refresh on the same location can leave `verified` true while it runs.

`verified` describes the current navigation. Email verification is a separate account property.

## 3. Login, registration and logout

### Login

1. [AuthPage](../src/components/auth/AuthPage.tsx) reads `login`, `user`, `status` and `verified` from the provider. On the login route it waits for verification and redirects a verified signed-in user to the localized dashboard.
2. A guest sees the form. A session service failure leaves the form available with a warning.
3. [LoginForm](../src/components/auth/LoginForm.tsx) accepts an email address or username in one field. It trims the identifier, preserves the password exactly and passes `{ identifier, password, rememberMe }` to `handleSubmit()`.
4. The provider cancels pending checks and sends `POST /api/auth/login`. On success it applies the returned user immediately. The form handles invalid credentials, pending or suspended accounts, validation failures and service errors.
5. The login page navigates with `replace: true`, preserving the locale. The completed dashboard navigation triggers another session check. Only then can the private dashboard query run.

### Registration

Signup calls `POST /api/auth/register`. When `verificationRequired` is true, the page opens the localized signup verification route with the email delivery result. Otherwise it opens login with an account-created notice. Registration does not call the provider's `login()` method. The signed-in redirect in `AuthPage` applies only in login mode.

### Logout

[AccountMenu](../src/components/header/AccountMenu.tsx) calls the shared `logout()`. The provider cancels pending checks, posts to `/api/auth/logout` and treats success or a `401` as a signed-out session. It clears the profile cache and redirects to login. On the dashboard, the page handles the guest redirect itself.

Other failures preserve the session and set `logoutError`. Use `loggingOut` to disable repeated submissions. Checks requested during login or logout are deferred. If the operation fails, the provider replays a skipped check.

## 4. Apply the pattern to a new page

### Step 1 — Choose the access rule

| Page type | Examples | Rule |
| --- | --- | --- |
| Public | Home, About, Contact | Render immediately. The shared header already reads auth state. |
| Public with member actions | Universities, Programs, Quiz | Keep browsing available. Gate saving, posting and other member actions individually. |
| Guest-only | Login | Redirect verified signed-in visitors to the dashboard. |
| Protected | Dashboard and Settings | Wait for verification, redirect guests and show retry UI on errors. |
| Role-protected | Future admin pages | Require a verified user, then check the required permissions. Enforce permissions on every restricted server endpoint. |

### Step 2 — Read the shared context

For a component one directory below `src/components`, use the following import. Select only the properties the component needs.

```tsx
import { useAuth } from "../../lib/auth";

const { user, status, verified, refreshSession } = useAuth();
```

| Context value | Use |
| --- | --- |
| `user` | Access ID, username, email, first and last name, role, locale and avatar URL. |
| `status`, `verified` | Decide whether to wait, retry, redirect or show content. |
| `isAuthenticated` | Read whether the stored status is authenticated. This alone does not verify the current location. |
| `login(input)`, `logout()` | Start or end the session. |
| `refreshSession()`, `expireSession()` | Retry a session check or respond to a confirmed session expiry. |
| `loggingOut`, `logoutError` | Show logout progress or failure feedback. |

### Step 3 — Protect only the member action on a public page

For example, keep the program details visible while the bookmark button checks the session. The component names below represent localized UI.

```tsx
function BookmarkAction() {
    const { user, verified, status, refreshSession } = useAuth();

    if (!verified || status === "loading") return <LoadingIndicator />;
    if (status === "error") {
        return <RetryButton onClick={() => void refreshSession()} />;
    }
    if (!user) return <LoginLink />;
    return <SaveBookmarkButton userId={user.id} />;
}
```

A validated forum intent returns the signed-in visitor to the localized university and composer. A bookmark intent takes precedence. Ordinary login opens the dashboard.

### Step 4 — Reuse a guard for a whole private page

**Proposed component** — `src/components/auth/RequireAuth.tsx`. Extract the dashboard's checks into one component when adopting this plan. Keep the page's private queries inside its authenticated child.

```tsx
import { useNavigate } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import type { AuthUser } from "../../lib/api";
import { useAuth } from "../../lib/auth";

interface RequireAuthProps {
    children: (user: AuthUser) => ReactNode;
    loading: ReactNode;
    error: (retry: () => void) => ReactNode;
}

export default function RequireAuth({
    children,
    loading,
    error,
}: RequireAuthProps) {
    const { user, status, verified, refreshSession } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (verified && status === "guest") {
            void navigate({
                to: "/{-$locale}/login",
                params: (prev) => ({ ...prev }),
                replace: true,
            });
        }
    }, [verified, status, navigate]);

    if (!verified || status === "loading") return loading;
    if (status === "error") return error(() => void refreshSession());
    if (!user) return loading;
    return children(user);
}
```

This proposed guard illustrates how to reset component state by user ID. The [current Settings page](../src/components/settings/SettingsPage.tsx) uses `useAuth()` directly and queries settings by user ID and tab.

```tsx
function SettingsPage() {
    return (
        <RequireAuth
            loading={<SettingsLoading />}
            error={(retry) => <SettingsError onRetry={retry} />}
        >
            {(user) => <SettingsContent key={user.id} user={user} />}
        </RequireAuth>
    );
}
```

For a role-protected page, check the role inside the authenticated child before mounting the private component.

```tsx
{(user) => user.role === "admin"
    ? <AdminDashboard user={user} />
    : <AccessDenied />}
```

When adding protected routes, give one component responsibility for the post-logout redirect. The current provider has a dashboard-specific exception. Generalize that behavior before adding more guards to avoid duplicate redirects.

## 5. Load private data safely

`GET /api/auth/me` identifies the session user. `GET /api/users/me` supplies the dashboard profile and saved quiz summaries. Pages that only need the user's name or role can use the context directly.

The current [dashboard](../src/components/profile/DashboardPage.tsx) follows this pattern.

```tsx
const { user, verified, expireSession } = useAuth();
const userId = verified ? user?.id : undefined;

const { data, error, refetch } = useQuery({
    ...dashboardQuery(userId ?? ""),
    enabled: !!userId,
});

useEffect(() => {
    if (userId && error instanceof UnauthenticatedError) {
        expireSession();
    }
}, [error, userId, expireSession]);
```

- Include the user ID in private query keys, for example `["settings", userId]`. The server must enforce ownership independently.
- Pass the query's abort signal to the API client. Reject profile responses whose owner differs from the verified user before displaying them.
- Keep the dashboard's 30-second profile cache. Extend the provider's cleanup to each new private query family on account change, expiry or logout.
- For a protected request returning `401`, expire the current session. A `403` should show access denied and preserve the session.
- Retry session errors with `refreshSession()`. Retry a failed feature query with its own `refetch()`.

## 6. Suggested migration order

1. Keep the existing provider, browser API client, login and registration flows. Extract the proposed guard from Dashboard and verify the existing behavior.
2. Keep [Settings](../src/components/settings/SettingsPage.tsx) on the owner-scoped settings API. Complete email-change verification separately from signup verification.
3. Migrate catalog bookmark writes. [Forum actions](ForumReplies.md) already require authenticated accounts and enforce author permissions on the server.
4. Connect [quiz results](../src/components/quiz/QuizResults.tsx) to authenticated saving while preserving guest progress. The [public profile API](../src/components/profile/ProfilePage.tsx) now enforces visibility.
5. Remove [DemoSessionProvider](../src/lib/demoSession.tsx) only after all consumers and local data dependencies have been migrated.

Confirm each feature's API contract before replacing demo behavior. Real login and the tab-local demo account are independent. Keep new messages in the Bosnian and English translation files and preserve unprefixed Bosnian routes and the English `/en` prefix.

## 7. Verification checklist for future implementation

Use the browser Network panel to filter requests by `/api/auth/me`. Open a public route, navigate to a protected page, then switch away and return. Check the request order and the UI together.

- [ ] A guest can browse public pages. Rendering several consumers does not add independent session requests.
- [ ] A guest opening `/dashboard` or `/en/dashboard` reaches the matching login route without seeing private content.
- [ ] A signed-in user opening login reaches the dashboard. Private data loads only after a verified session.
- [ ] Registration reaches login or email verification according to the response.
- [ ] Refresh, rapid navigation and window focus preserve the latest valid result. An expired session removes private content.
- [ ] A failed session check offers retry. A protected API `401` expires the session. A `403` preserves it.
- [ ] Successful logout clears private caches. Failed logout offers feedback. Switching accounts never shows the previous user's data.
- [ ] Both languages show accessible loading, error and retry states.

After future frontend code changes, run the project checks from `frontend/` and record their results in the current branch's progress tracker.

```sh
npx @biomejs/biome ci .
npm run check
npm run build
```
