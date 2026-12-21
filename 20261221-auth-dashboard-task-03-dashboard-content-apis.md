# Task 03 — Owner-Only Dashboard Content APIs

Status: Not started. This file is a plan only until the user explicitly instructs an agent to execute Task 03.

Depends on: Tasks 01 and 02.
Blocks: Task 09.
Checkpoint: Stop after this task and report before starting Task 04.

## Objective

Add the three missing authenticated dashboard endpoints:

- `GET /api/users/me/posts`
- `GET /api/users/me/replies`
- `GET /api/users/me/bookmarks`

Do not add `GET /api/users/me/quiz-results`; quiz results remain in `GET /api/users/me`.

## Common contract

All three endpoints:

- Require authentication and the Task 02 principal.
- Derive the owner only from the session/principal.
- Accept `page` and `pageSize` query parameters.
- Default to `page=1`, `pageSize=20`.
- Require integer `page >= 1` and integer `1 <= pageSize <= 100`.
- Return newest first with deterministic secondary ordering.
- Return exactly:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 20,
  "total": 0
}
```

- Return `401` for missing/invalid sessions.
- Return `400` problem JSON for invalid pagination or locale.
- Never accept `userId`, `authorId`, or another owner selector from the client.

## Posts contract

Each post item contains:

- `id`
- `universityId`
- `universitySlug`
- `title`
- `body`
- `status`: only `visible` or `pending`
- `replyCount`
- `score`
- `author`: `{ id, role }`
- `createdAt`
- `lastActivityAt`
- `lockedAt`
- `pinnedAt`

Filtering:

- `authorId` equals the session user.
- Status is `visible` or `pending`.
- Exclude `hidden`, `rejected`, and moderation-deleted questions.
- Include university slug for frontend linking.
- Order by `createdAt DESC, id DESC`.

## Replies contract

Each reply item contains:

- `id`
- `questionId`
- `parentId`
- `depth`
- `body`
- `status`: only `visible` or `pending`
- `score`
- `author`: `{ id, role }`
- `createdAt`
- `question`: `{ id, title, universitySlug }`

Filtering:

- `authorId` equals the session user.
- Reply status is `visible` or `pending`.
- Parent question status is `visible` or `pending`.
- Exclude replies whose parent question is `hidden` or `rejected`.
- Order by `createdAt DESC, id DESC`.

## Bookmarks contract

Accept `locale=bs|en`, defaulting to `bs`.

Return one unified newest-first list across university, faculty, and program bookmarks. Each item contains:

- `type`: `university`, `faculty`, or `program`
- `id`: bookmarked entity ID
- `name`: localized display name
- `universitySlug`: string
- `facultySlug`: string or `null`
- `programSlug`: string or `null`
- `createdAt`: bookmark creation time

Rules:

- University bookmark: faculty/program slugs are `null`.
- Faculty bookmark: program slug is `null`; include parent university slug.
- Program bookmark: include program, faculty, and university slugs.
- Prefer the requested locale translation.
- Fall back to Bosnian translation, then to the entity slug.
- Exclude deleted universities, faculties, and programs.
- Exclude faculty/program bookmarks whose parent catalog entity is deleted.
- Order globally by bookmark `createdAt DESC`, with deterministic tie-breaking by type and ID.
- Pagination and `total` apply to the unified list, not separately to each bookmark type.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, backend blueprint, and current backend tracker.
- `backend/src/contracts/users.ts`
- `backend/src/contracts/forum.ts`
- `backend/src/contracts/common.ts`
- `backend/src/modules/users/users.routes.ts`
- `backend/src/modules/users/users.service.ts`
- `backend/src/modules/users/users.repository.ts`
- `backend/src/modules/users/users.mapper.ts`
- `backend/src/modules/forum/forum.mapper.ts`
- Relevant `Question`, `Reply`, bookmark, catalog, and translation models in `backend/prisma/schema.prisma`.
- Frontend dashboard tab expectations in `frontend/src/components/profile/DashboardPage.tsx`.

## Allowed change area

- Backend users contracts/routes/service/repository/mapper.
- Shared pagination/locale contract reuse.
- Backend tests and tracker/documentation.

Do not change Prisma schema, forum write behavior, bookmark creation/deletion, frontend rendering, or demo data in this task.

## Subtasks

### 3.1 Record the baseline

- [ ] Inspect `git status`, preserve unrelated changes, and append a Task 03 start entry to the backend tracker.
- [ ] Confirm Tasks 01 and 02 are complete.
- [ ] Confirm no existing user-scoped posts/replies/bookmarks route exists under another path.
- [ ] Confirm the database already contains all required fields and relations; stop and report if a required field is genuinely absent.

### 3.2 Define contracts

- [ ] Reuse the existing page-params schema where possible.
- [ ] Define dashboard post and reply schemas with status narrowed to `visible | pending`.
- [ ] Define the bookmark item schema with the exact fields above.
- [ ] Define paginated response schemas for posts, replies, and bookmarks.
- [ ] Define bookmark query schema as pagination plus `locale` defaulting to `bs`.
- [ ] Export inferred TypeScript types for service and mapper use.
- [ ] Do not reuse a public forum schema if it would allow hidden/rejected dashboard items or omit linking context.

### 3.3 Implement repository queries

- [ ] Add `findMyPosts(userId, page, pageSize)` or equivalent.
- [ ] Query only the owner's visible/pending questions.
- [ ] Include author ID/role and university slug.
- [ ] Return page items and total from the same filter, preferably transactionally.
- [ ] Add `findMyReplies(userId, page, pageSize)` or equivalent.
- [ ] Query only the owner's visible/pending replies under visible/pending questions.
- [ ] Include author ID/role and parent question ID/title/university slug.
- [ ] Return page items and total from the same filter, preferably transactionally.
- [ ] Add bookmark queries for all three bookmark tables.
- [ ] Filter every bookmark query by session user ID and non-deleted entity/parents.
- [ ] Include slugs and translations needed for requested-locale and Bosnian fallback.
- [ ] Implement unified bookmark ordering/pagination correctly. Fetching `offset + pageSize` candidates from each source before merging is acceptable; fetching only `pageSize` from each source before applying offset is not.
- [ ] Compute unified total as the sum of filtered counts from all three sources.
- [ ] Keep all Prisma access in the repository.

### 3.4 Implement mappers and service methods

- [ ] Map post dates to ISO strings and include `universitySlug`.
- [ ] Map reply dates to ISO strings and include nested question context.
- [ ] Map each bookmark type to the unified item shape.
- [ ] Implement localized bookmark-name fallback exactly: requested locale, Bosnian, slug.
- [ ] Add service methods that accept principal user ID plus validated query values.
- [ ] Ensure service methods cannot be called with a client-selected owner.
- [ ] Return `{ items, page, pageSize, total }` for every endpoint.

### 3.5 Register routes

- [ ] Add `GET /me/posts` inside the users plugin so the public path is `/api/users/me/posts`.
- [ ] Add `GET /me/replies` so the public path is `/api/users/me/replies`.
- [ ] Add `GET /me/bookmarks` so the public path is `/api/users/me/bookmarks`.
- [ ] Attach query and response schemas.
- [ ] Attach `requireAuth` to all three routes.
- [ ] Pass only principal user ID and validated query values to the service.
- [ ] Do not add POST, PATCH, or DELETE bookmark/content routes.

### 3.6 Add focused tests

- [ ] All three canonical routes are registered.
- [ ] Unauthenticated requests return `401`.
- [ ] Invalid page, page size, and locale return `400`.
- [ ] Owner A never receives owner B's posts, replies, or bookmarks.
- [ ] Visible and pending posts are included.
- [ ] Hidden and rejected posts are excluded.
- [ ] Visible and pending replies are included when the parent is visible or pending.
- [ ] Hidden/rejected replies are excluded.
- [ ] Replies under hidden/rejected questions are excluded.
- [ ] Pagination totals and page boundaries are correct.
- [ ] Bookmark types merge into one newest-first list.
- [ ] Bookmark pagination works across type boundaries.
- [ ] English bookmark names are used when present.
- [ ] Bosnian fallback and slug fallback work.
- [ ] Deleted catalog entities and deleted parents are excluded.
- [ ] Response objects contain no extra private fields.

### 3.7 Verify and document

- [ ] Run only authorized backend tests/typecheck/build.
- [ ] Run `git diff --check`.
- [ ] Record contracts, implementation, test results, and unrun checks in the backend tracker.
- [ ] Stop and report. Do not start Task 04 without user instruction.

## Guards and assumptions

- Owner identity comes only from the session/principal.
- Only visible and pending own posts/replies appear.
- Hidden, rejected, and moderation-deleted content never appears.
- Bookmark names fall back requested locale -> Bosnian -> slug.
- No schema migration is expected for this task.
- No bookmark mutation endpoint is in scope.
- No separate quiz-results endpoint.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- All three endpoints exist at canonical paths and require auth.
- Responses match the exact contracts above.
- Owner isolation, status filtering, bookmark localization, ordering, and pagination are tested.
- Authorized checks pass or unrun checks are explicitly reported.
