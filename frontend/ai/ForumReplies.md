# Task 13 — Forum comments and replies

**Status** · Planned, awaiting implementation

**Priority** · P2 · [Frontend priority queue](FrontendPriorityQueue.md#13-forum-comments-and-replies)

**Dependencies** · [Task 12 — Forum questions](ForumQuestions.md) and [Task 12.5 — Edit and delete questions](Step12.5.md)

**Estimated effort** · 4–6 working days, including the database migration and API integration

## 1. Summary

Connect university forums to the existing Fastify API and PostgreSQL database. Preserve question creation, editing and deletion, then add replies and synchronize activity with the dashboard.

The forum currently uses demo accounts and tab-local storage. Authentication and dashboard activity already use the API. The original queue estimate of 1–1.5 days covers the reply interface. The expanded estimate includes moving the existing question features to the API.

### Agreed decisions

| Feature | Decision |
| --- | --- |
| Storage | PostgreSQL through the existing Fastify API |
| Who can reply | All authenticated roles, including high school students |
| Guests | Read questions and replies, sign in to participate |
| Author identity | First name and last initial, with localized role |
| Question title | Required, maximum 150 characters |
| Question details | Optional, maximum 3,000 characters |
| Reply | Required, maximum 2,000 characters |
| Reply structure | One chronological list per question, oldest first |
| Language | Preserve submitted text in its original language |
| Question deletion | Remove the question text and author, retain existing replies under a localized notice and close the thread |

Voting remains Task 14. Nested reply creation, reply editing and deletion, notifications and new moderation interfaces are outside Task 13.

## 2. Phase A — Backend and database prerequisites

**Estimated effort** · 1–1.5 days

### Database migration

Create a forward-compatible Prisma migration that preserves existing questions and replies.

- Increase the question title limit from 100 to 150 characters.
- Increase the body limit from 2,000 to 3,000 characters. Store omitted details as an empty string.
- Add nullable `editedAt` and `deletedAt` timestamps to questions.
- Allow empty titles exclusively for deleted questions.
- Preserve existing UUIDs, author relationships, publication timestamps and reply relationships.
- Keep the existing PostgreSQL trigger responsible for updating `reply_count` and `last_activity_at`. Avoid duplicate increments in application code.

Existing database questions require no text conversion. Leave browser-stored demo submissions untouched and exclude them from the live forum.

### API endpoints

Extend the existing forum routes, service, repository and mappers. Keep Zod contracts and frontend types aligned.

| Method | Endpoint | Work |
| --- | --- | --- |
| GET | `/api/forum/universities/:slug/questions` | Extend question and author responses |
| POST | `/api/forum/universities/:slug/questions` | Update validation and allow optional details |
| GET | `/api/forum/questions/:id` | Retrieve a single question for direct links |
| PATCH | `/api/forum/questions/:id` | Allow the author to edit a question |
| DELETE | `/api/forum/questions/:id` | Allow the author to delete a question |
| GET | `/api/forum/questions/:id/replies` | Strengthen visibility checks and return author labels |
| POST | `/api/forum/questions/:id/replies` | Strengthen validation and thread availability checks |

### Author information and permissions

Extend public forum author responses with a server-generated display label.

```ts
type ForumAuthor = {
  id: string | null;
  displayName: string | null;
  role: AuthRole;
};
```

For example, show **Amar K. · University student** on a question or reply.

- Generate the abbreviated name on the server. The existing account display name can contain a full surname.
- Exclude full surnames, email addresses and private profile fields from public responses.
- For unavailable authors, display a localized deleted-user label and omit the role.
- Render author information as plain text until real public profiles are integrated. Avoid linking real authors to demo identities.
- Retain the existing `answerQuestion: "*"` capability and require authentication for writes.
- Update outdated role descriptions in both blueprints and the forum service comments.

### Question editing

- Check ownership and thread availability on the server. Accept only editable content and the original version needed for conflict detection.
- Preserve the question ID, university, author, publication date and chronological position.
- Set `editedAt` only when normalized content changes. Show an edited indicator with an accessible edit date.
- Reject stale edits and retain the draft so the author can review the latest saved version.
- Prevent edits to locked, deleted or moderated questions.

### Question deletion

| Situation | Result |
| --- | --- |
| Question has no replies | Remove it from the public forum and the author's Posts |
| Question has replies | Clear its title, details and author association, retain replies and lock the thread |
| Another user attempts deletion | Reject the request |
| Question is already deleted | Prevent further changes |

Coordinate deletion and concurrent reply creation in a database transaction. Preserve other authors' replies even if a reply arrives while deletion is in progress.

Deleted questions with visible replies remain accessible under a localized notice. Remove them from the original author's Posts. Keep the replies in their respective authors' dashboards, with the deletion notice in place of the original title.

Keep author deletion separate from moderation status. A later moderation action must never restore the cleared content or reopen an author-deleted thread.

### Reply creation

Send a plain-text body to the existing reply endpoint.

```json
{
  "body": "My experience with this faculty was very positive."
}
```

- Derive the author from the authenticated session.
- Trim surrounding whitespace and reject empty submissions or content exceeding 2,000 characters.
- Preserve internal spacing, line breaks and Unicode characters.
- Omit `parentId` for all new frontend submissions.
- Reject replies to missing, hidden, deleted or locked questions. Verify that the university remains available.
- Return the created reply with its generated ID, author and timestamp.

Public reply retrieval must check the parent question's visibility. Keep visible replies readable on locked threads and retained deletion notices.

## 3. Phase B — Connect the existing forum to the API

**Estimated effort** · 1 day

### Replace demo dependencies

Refactor `UniversityForum`, `ForumThreadCard`, `ForumAuthor` and the question management components to use real authentication and API data.

- Replace forum usage of `useDemoSession()` with `useAuth()`.
- Replace local discussion generation with TanStack Query.
- Reuse the authenticated API client, error handling and request cancellation. Keep browser-only requests out of SSR.
- Remove demo storage notices from the live forum.
- Preserve the current forum layout, typography, colors and spacing.
- Leave unrelated demo features intact.

Verify the four frontend university slugs against the target database. If any are missing, use the [existing catalog import process](../../backend/prisma/catalog/README.md).

| University | Slug |
| --- | --- |
| University of Sarajevo | `unsa` |
| International University of Sarajevo | `ius` |
| Sarajevo School of Science and Technology | `ssst` |
| International Burch University | `ibu` |

### Question loading

- Load 20 questions initially, newest first. Provide a localized **Load more questions** button.
- Use stable UUIDs for React keys and direct links.
- Display a loading skeleton, empty state and retryable error state.
- Keep the university page usable when the forum API fails.
- Preserve loaded questions and open editors during faculty selection changes.

### Preserve Tasks 12 and 12.5

Connect the existing question form, edit controls and delete confirmation dialog to the API. Preserve character counters, validation, cancellation, discard confirmation, focus restoration and duplicate submission prevention.

Restore question management controls in Dashboard → Posts using the same shared logic. Explain the effect of deletion on existing replies in the confirmation dialog.

## 4. Phase C — Reply interface

**Estimated effort** · 1–1.5 days

### Default question card

Add **Reply** beside the reply count. Keep question management controls aligned to the right when available.

```text
┌───────────────────────────────────────────────────────────┐
│ Amar K. · High school student                 23 Dec 2026 │
│                                                           │
│ Is the entrance exam difficult?                            │
│                                                           │
│ How much preparation would you recommend?                  │
│                                                           │
│ ───────────────────────────────────────────────────────── │
│ 2 replies     ↩ Reply                    ✎ Edit   Delete  │
│                                                           │
│   Amina H. · University student               23 Dec 2026 │
│   I started preparing about two months before the exam.   │
│                                                           │
│   Tarik M. · Alumni                           23 Dec 2026 │
│   Practising previous exams helped me the most.           │
└───────────────────────────────────────────────────────────┘
```

### Expanded reply form

Clicking **Reply** opens an inline composer below the question footer and above its replies. Reuse the question form's input styling, focus treatment, buttons and theme tokens.

```text
┌───────────────────────────────────────────────────────────┐
│ 2 replies     ↩ Reply                                     │
│                                                           │
│ Your reply                                                │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Write your reply...                                   │ │
│ │                                                       │ │
│ │                                                       │ │
│ └───────────────────────────────────────────────────────┘ │
│                                              0 / 2,000    │
│                                                           │
│                              [ Cancel ] [ Post reply ]    │
│                                                           │
│ ───────────────────────────────────────────────────────── │
│   Existing replies...                                     │
└───────────────────────────────────────────────────────────┘
```

### Composer behavior

- Focus the textarea on opening. Allow one active question or reply editor per university page.
- Expand the textarea as the user types, up to a maximum height. Show a live character counter.
- Disable submission for empty, whitespace-only or invalid content.
- Keep Enter available for line breaks. Support Ctrl/Cmd + Enter to submit.
- Support Escape and Cancel to close. Restore focus to the initiating control.
- Prompt before discarding unsaved changes or switching editors.
- Preserve drafts during faculty changes, language switches and temporary authentication revalidation.
- Clear drafts when leaving the university, signing out or changing accounts.

### Submission states

| State | Behavior |
| --- | --- |
| Empty | Disable submission |
| Writing | Update counter and validation |
| Submitting | Disable repeated submission and show progress |
| Success | Close composer, display reply and update count |
| Network failure | Preserve draft and allow retry |
| Expired session | Prompt for authentication |
| Locked or deleted thread | Refresh thread state and explain why submission failed |

After success, scroll to and focus the new reply. Announce the result to screen readers and keep the reply clear of the sticky header.

### Reply list

- Display replies oldest first, breaking timestamp ties by ID.
- Show abbreviated author names, localized roles and dates.
- Preserve line breaks and wrap long words and URLs. Render submissions as escaped plain text.
- Display existing nested database replies in the same flat chronological list.
- Load replies when their thread is expanded or reaches the visible area.
- Allow users to collapse and reopen replies without losing loaded data.
- Avoid individual author and translation requests for each reply.

### Guest experience

Guests can read publicly available questions and replies. Replace **Reply** with **Sign in to reply**.

Extend the existing forum login intent to carry the university, selected faculty and question. On successful login, return to the original localized page, focus the question and open the reply composer. Preserve normal dashboard redirects and existing bookmark intent behavior.

### Deleted questions

```text
┌───────────────────────────────────────────────────────────┐
│ This question was deleted by its author.                  │
│ Existing replies are preserved. This discussion is closed.│
│                                                           │
│ 2 replies                                                 │
│                                                           │
│   Amina H. · University student               23 Dec 2026 │
│   I started preparing about two months before the exam.   │
└───────────────────────────────────────────────────────────┘
```

Hide the original question content, author identity and writing controls.

## 5. Phase D — Dashboard and navigation integration

**Estimated effort** · 0.5–1 day

### Dashboard → Replies

Reuse the authenticated `/api/users/me/replies` endpoint. Include replies written on the user's own questions.

Each reply card should show the parent question title or localized deletion notice, original reply content, publication date, existing status and score, and a link to the exact reply in its university forum.

### Dashboard → Posts

- Refresh reply counts after successful submissions.
- Reflect question edits and deletions. Display the edited indicator where applicable.
- Preserve the selected dashboard tab and scroll position during management operations.

### Direct links

Preserve existing question links and introduce precise reply links.

```text
/universities/unsa#<question-id>
/en/universities/unsa?question=<question-id>#reply-<reply-id>
```

Validate the new question search parameter alongside the existing faculty selection. If a linked question falls outside the initially loaded page, fetch it through the single-question endpoint, verify its university, render it once and focus the requested content. Expand the reply list before focusing a reply.

Handle inaccessible or removed targets with a localized explanation.

### Cache synchronization

Use dedicated TanStack Query keys for forum questions, individual threads and reply lists.

After a successful reply, perform the following steps.

1. Insert the returned reply into the loaded list exactly once.
2. Update the displayed reply count.
3. Refresh the affected question and university discussion queries.
4. Invalidate the authenticated user's dashboard Posts and Replies queries across both locales.
5. Reconcile displayed data with the server response.

Prevent concurrent duplicate submissions. Disable automatic retries for write requests. Ignore stale responses after an account or university change.

## 6. Localization, accessibility and responsive design

Add matching Bosnian and English translations to the existing university and profile namespaces. Include accessible labels, validation, loading states, confirmations and errors.

| English | Bosnian |
| --- | --- |
| Reply | Odgovori |
| Your reply | Tvoj odgovor |
| Write your reply... | Napiši svoj odgovor... |
| Post reply | Objavi odgovor |
| Sign in to reply | Prijavi se da odgovoriš |
| No replies yet | Još nema odgovora |
| Your reply has been posted. | Tvoj odgovor je objavljen. |
| This discussion is closed. | Ova rasprava je zatvorena. |
| This question was deleted by its author. | Autor je izbrisao ovo pitanje. |
| Deleted user | Izbrisani korisnik |

Implement correct Bosnian and English reply-count pluralization. Language changes must preserve original question and reply content, identifiers, navigation targets and active drafts. Use unprefixed Bosnian routes and `/en` for English frontend routes.

### Responsive requirements

- Support widths from 360px and touch targets of at least 44 × 44px.
- Allow footer actions to wrap naturally on mobile. Reduce reply indentation on narrow screens.
- Prevent horizontal overflow from long submissions.
- Support light and dark themes using existing design tokens.
- Provide visible labels, keyboard focus states and accessible status announcements.

## 7. Testing and acceptance criteria

**Estimated effort** · 0.5–1 day

### Backend coverage

- [ ] Every authenticated role can ask and reply.
- [ ] Guests can read but cannot submit.
- [ ] Authors can edit and delete only their own questions.
- [ ] Question and reply length boundaries are enforced.
- [ ] Title-only questions are accepted.
- [ ] Locked, hidden and deleted threads reject new replies.
- [ ] Deleted questions preserve other users' replies.
- [ ] Concurrent deletion and reply creation cannot lose contributions.
- [ ] PostgreSQL maintains accurate visible reply counts.
- [ ] Public responses contain no private author fields.

### Frontend coverage

- [ ] Open, write, cancel, discard and submit a reply.
- [ ] Preserve drafts after recoverable failures.
- [ ] Prevent double submissions.
- [ ] Update reply counts immediately.
- [ ] Verify persistence after refresh and signing in again.
- [ ] Verify activity from two separate authenticated accounts.
- [ ] Verify dashboard links to questions beyond the first page.
- [ ] Verify guest login returns to the correct composer.
- [ ] Preserve original submissions when switching between BS and EN.
- [ ] Check question creation, editing and deletion for regressions.
- [ ] Verify faculty switching and existing header controls.
- [ ] Check SSR and hydration without browser-only API errors.
- [ ] Test keyboard navigation, screen reader announcements and both themes.
- [ ] Test at 360px, 768px, 1024px and desktop widths.

### Verification commands

Run the required frontend checks from `frontend/` after code changes.

```sh
npx @biomejs/biome ci .
npm run check
npm run build
git diff --check
```

Run the applicable automated frontend suites and browser integration checks against `http://localhost:8080`.

Backend verification includes `npm run typecheck`, `npm test` and `npm run build`. Follow the [backend guide](../../backend/ai/AGENTS.md) for explicit execution authorization and record any checks that were skipped.

## 8. Implementation order and documentation

| Order | Deliverable | Estimate |
| --- | --- | --- |
| 1 | Database migration and API contracts | 0.5 day |
| 2 | Question management, deletion and permissions | 0.5–1 day |
| 3 | Replace demo forum with live API data | 1 day |
| 4 | Reply composer and reply list | 1–1.5 days |
| 5 | Dashboard synchronization and navigation | 0.5–1 day |
| 6 | Testing, accessibility and documentation | 0.5–1 day |
| | **Total** | **4–6 days** |

Deploy the database migration first, followed by the API changes and then the frontend integration.

### Documentation checklist

- [ ] Update this plan with the implementation handoff and verification results.
- [ ] Update both blueprints with the agreed answering permissions.
- [ ] Update Task 12 and 12.5 documentation to reflect database persistence.
- [ ] Update relevant privacy and storage disclosures in both languages.
- [ ] Record implementation actions and verification results in the current branch's frontend and backend trackers.
- [ ] Mark Task 13 complete in the priority queue only after verification.

**Completion criterion** · A signed-in high school student can ask a question, another authenticated user can reply from a separate session, both users can see the persisted discussion and accurate dashboard activity, and deleting the original question preserves the other user's contribution.
