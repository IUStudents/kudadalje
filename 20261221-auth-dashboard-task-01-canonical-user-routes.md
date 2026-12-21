# Task 01 — Canonical User Routes and Contracts

Status: Not started. This file is a plan only until the user explicitly instructs an agent to execute Task 01.

Depends on: Nothing.
Blocks: Tasks 02, 03, and 09.
Checkpoint: Stop after this task and report before starting Task 02.

## Objective

Make `GET /api/users/me` and `PATCH /api/users/me` the only registered profile routes, and make the backend contract, service return type, repository, mapper, and frontend type all describe the same response:

```json
{
  "profile": {},
  "savedQuiz": {
    "quizResults": []
  }
}
```

Do not keep `/api/users/users/me` as an alias.

## Known current state

- `backend/src/app.ts` registers the users plugin with prefix `/api/users`.
- `backend/src/modules/users/users.routes.ts` declares inner routes `/users/me`, producing `/api/users/users/me`.
- `frontend/src/lib/api.ts` correctly calls `/api/users/me`.
- The route's inline response schema includes `savedQuiz`, but exported `userMeResponseSchema` in `backend/src/contracts/users.ts` contains only `profile`.
- `UsersService.getMe()` already returns profile plus saved quiz results.
- `UsersRepository.findProfile()` and `findSavedQuizResults()` query existing `User` and `QuizResult` data.
- `toProfile()` and `toSavedQuizState()` already map the fields consumed by the frontend.
- Saved quiz results must remain in this response; do not create `/api/users/me/quiz-results`.

## Read before editing

- Repository `AGENTS.md`.
- `backend/ai/AGENTS.md` and the localization/auth sections of `backend/ai/blueprint.md`.
- Current backend branch tracker under `backend/ai/kudadalje-agent-docs/progress/`.
- `backend/src/app.ts`
- `backend/src/contracts/users.ts`
- `backend/src/modules/users/users.routes.ts`
- `backend/src/modules/users/users.service.ts`
- `backend/src/modules/users/users.repository.ts`
- `backend/src/modules/users/users.mapper.ts`
- `frontend/src/lib/api.ts`
- Existing backend route/app tests.

## Allowed change area

- Backend users contract, routes, service, repository, and mapper.
- Backend tests for route registration and users responses.
- A frontend comment/type alignment in `frontend/src/lib/api.ts` only if needed.
- Relevant branch tracker and implementation-plan documentation.

Do not change auth registration, dashboard content endpoints, Prisma schema, settings UI, or demo behavior in this task.

## Subtasks

### 1.1 Record the baseline

- [x] Inspect `git status` and preserve all unrelated changes.
- [x] Confirm the current branch and read its backend tracker.
- [x] Append a tracker entry saying Task 01 has begun, with the actual Europe/Sarajevo timestamp.
- [x] Confirm from source that the plugin prefix is `/api/users` and the inner routes are `/users/me`.
- [x] Confirm the frontend path remains `/api/users/me`; do not change the frontend to the doubled path.

### 1.2 Fix the exported users contract

- [x] In `backend/src/contracts/users.ts`, keep `profileSchema` as the profile source of truth.
- [x] Keep `savedQuizStateSchema` as `{ quizResults: [...] }`.
- [x] Change `userMeResponseSchema` to exactly `{ profile: profileSchema, savedQuiz: savedQuizStateSchema }`.
- [x] Export the inferred `UserMeResponse` type if the module does not already export an equivalent type.
- [x] Ensure each quiz result contains exactly the frontend-consumed fields: `id`, `createdAt`, `hollandCode`, and `quizVersion`.
- [x] Ensure `createdAt` is an ISO datetime string in the contract.
- [ ] Do not add fields the frontend does not consume unless required to prevent data loss; report any proposed addition at the checkpoint instead of silently expanding the contract.

### 1.3 Register only the canonical routes

- [x] In `backend/src/modules/users/users.routes.ts`, change the GET inner path from `/users/me` to `/me`.
- [x] Change the PATCH inner path from `/users/me` to `/me`.
- [x] Leave the plugin prefix in `backend/src/app.ts` as `/api/users`.
- [x] Replace the GET route's inline response schema with imported `userMeResponseSchema`.
- [x] Remove now-unused imports such as `z` if no longer needed.
- [x] Keep `requireAuth` on both routes.
- [x] Keep the session user ID as the only owner identifier; never accept a user ID from query, params, or body.
- [x] Do not register a compatibility alias for `/api/users/users/me`.

### 1.4 Align service, repository, and mapper

- [x] Change `UsersService.getMe()` to return the exported `UserMeResponse` type.
- [x] If the session user no longer exists, throw `UnauthorizedError` rather than `NotFoundError`, because the session no longer represents a valid account.
- [x] Verify `findProfile(userId)` queries `User` by primary key only.
- [x] Verify `findSavedQuizResults(userId)` filters by `userId` and orders newest first. Add a deterministic secondary order by `id` descending if needed for equal timestamps.
- [x] Verify `toProfile()` returns every `profileSchema` field and no credential/status internals.
- [x] Verify `toSavedQuizState()` converts dates with `toISOString()` and returns only the four contracted quiz fields.
- [x] Verify `updateMe()` returns `profileSchema` data through `toProfile()`.
- [ ] Verify profile-update repository errors for invalid university/faculty/program IDs become stable client errors instead of raw Prisma errors. If the shared error-mapping fix belongs to Task 06, record the exact gap and add a failing/pending test note rather than expanding scope silently.

### 1.5 Align the frontend type comment

- [x] In `frontend/src/lib/api.ts`, remove or update the comment saying the backend exported schema omits `savedQuiz`.
- [x] Confirm `UserMeResponse` still matches the backend contract exactly.
- [x] Confirm `getMyProfile()` still calls `/api/users/me` with credentials included and `cache: "no-store"`.
- [x] Do not change dashboard rendering or cache behavior in this task.

### 1.6 Add focused backend tests

- [x] Prove `GET /api/users/me` is registered.
- [x] Prove `PATCH /api/users/me` is registered.
- [x] Prove `GET /api/users/users/me` and `PATCH /api/users/users/me` are not registered.
- [x] Prove unauthenticated GET and PATCH return `401` problem JSON.
- [x] With a mocked authenticated session/repository boundary, prove GET returns `{ profile, savedQuiz: { quizResults } }`.
- [x] Prove quiz results belong only to the session user and are newest first.
- [x] Prove PATCH updates only allowed profile fields for the session user and returns the profile contract.
- [x] Prove a deleted session user receives `401`, not a profile or `404`.

### 1.7 Verify and document

- [x] Run only authorized backend tests/typecheck/build and any frontend check required by a frontend comment/type change.
- [x] Run `git diff --check`.
- [x] Update the backend tracker with implementation and verification results, including checks not run and why.
- [x] Update the source implementation plan only to record that the canonical-route dependency is resolved; do not rewrite unrelated history.
- [x] Stop and report. Do not start Task 02 without user instruction.

## Guards and assumptions

- Frontend path `/api/users/me` is authoritative.
- No doubled-route alias is allowed.
- Quiz results stay inside `/api/users/me`; no separate quiz-results endpoint.
- The owner always comes from the session.
- Private profile responses must not be shared-cached.
- Do not expose password hashes, account status internals, deactivation fields, or login-event data in the profile response.
- Preserve unrelated dirty-worktree changes.
- Do not commit or push.
- Backend shell/tests/build require explicit execution authorization under backend guidance.

## Acceptance criteria

- Canonical GET/PATCH routes exist and doubled routes do not.
- Backend contract, route schema, service type, mapper output, and frontend type agree.
- Unauthenticated and deleted-user sessions receive `401`.
- Profile and quiz data are owner-only.
- Focused tests and authorized checks pass, or unrun checks are explicitly reported.
