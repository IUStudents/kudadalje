# Step 12.5 · Edit and delete forum questions

> **Task 13 · 25 December 2026.** [Forum integration](ForumReplies.md) supersedes the demo workflow below. Questions persist in PostgreSQL. Authors manage open questions in the forum and Dashboard → Posts. Edits check the content revision. Deletion clears the question and keeps existing replies in a closed discussion. The previous test record documents the tab-local prototype.

**Implemented 2026-12-21 · 🟡 P2 · Frontend · `fix/P2-task12.5`**

Build on [Task 12 · Forum question submission](ForumQuestions.md) before [Task 13 · Forum comments and replies](FrontendPriorityQueue.md#13-forum-comments-and-replies). The planning branch is `fix/P2-task12`.

## 1. Goal and permissions

Authors can correct a question or remove it without deleting their demo account. Offer the same actions on the university forum card and in **Dashboard → Posts**. An edit or deletion should appear immediately in both places and in the next account export.

| Question | Edit | Delete |
| --- | :---: | :---: |
| Submitted by the active account in this tab | Yes | Yes |
| Submitted by another account | No | No |
| Prewritten sample, including one attributed to the viewer | No | No |
| Any question viewed by a guest | No | No |

All four public roles have these permissions. There is no editing time limit. Keep sample replies, Dashboard → Replies and public profiles read-only. Staff moderation belongs to a later task.

## 2. Author experience

### Question cards

Place **Edit** and **Delete** after the reply count. Use the existing pen icon and add a matching trash icon to the shared SVG sprite. Keep the text visible on touchscreens. Use muted text for Edit and the danger color for Delete, with visible hover, pressed and keyboard focus states.

```text
┌──────────────────────────────────────────────────────────────┐
│ Ema K. · High school student                   Dec 20, 2026 │
│                                                              │
│ What is the entrance exam like?                              │
│ Which mathematics topics should I prepare?                   │
│                                                              │
│ No replies yet                            [ Edit ] [ Delete ] │
└──────────────────────────────────────────────────────────────┘
```

On narrow cards, wrap the actions below the count. Keep at least 44 × 44px per action. Each accessible name should include the question title. In Posts, retain the university link, original date, reply count and existing reply preview.

### Inline editing

Select **Edit** to replace the title and details inside the current card with the existing question form. Stay on the same page and keep the author or university context visible.

```text
Edit question

Question title *
[ What is the entrance exam like?       ]
                                31 / 150

Details (optional)
[ Which mathematics topics should      ]
[ I prepare?                           ]
                              42 / 3,000

           [ Cancel ] [ Save changes ]
```

1. Prefill the original text and counters. Focus the title and keep it below the sticky header. Hide the card's management actions while editing.
2. Reuse Task 12 validation. The title must contain non-whitespace text and fit within 150 characters. Details are optional up to 3,000 characters. Support adding details to a title-only question and clearing details completely.
3. Trim surrounding whitespace, preserve internal line breaks and render plain text in its original language. Compare normalized values to the original. Disable **Save changes** until the content differs.
4. On save, prevent duplicate requests and announce progress. If validation fails, focus the first invalid field. If the write fails, retain the draft and allow retry.
5. On success, show the updated card, announce the change and focus the heading. Keep the original publication date, chronological position and direct link. Add **Edited** beside the date with the latest edit date in accessible text. Keep only the latest version.
6. Cancel or Escape closes an unchanged editor immediately. If the author changed anything, offer **Keep editing** and **Discard changes**. Discard restores the saved card and returns focus to Edit.

Only one creation or editing form may be active per page. Apply the same discard check before opening a different form. Preserve drafts across faculty switches. Clear them when leaving the university or changing accounts. Keep dashboard section selection and scroll position when editing there.

### Deletion

Reuse the [shared confirmation dialog](../src/components/ui/ConfirmationDialog.tsx). Show the exact question title as wrapping plain text. The author confirms with a button and does not need to retype the title.

```text
Delete question?

“What is the entrance exam like?”

This will permanently remove the question from the
university forum and your posts in this demo tab.
You cannot undo this action.

                   [ Cancel ] [ Delete question ]
```

- Focus Cancel first. Cancel and Escape close the dialog and restore focus to Delete.
- Require explicit confirmation. Prevent repeat actions while deleting. On failure, keep the question visible and offer retry with a localized error.
- On success, permanently remove only the selected question from this tab. Announce the deletion. There is no Undo action or recycle bin.
- Focus the next remaining question, then the previous one if needed. If no questions remain, restore the existing empty state and focus Ask a question in the forum or the exploration link in Posts.
- If the deleted question is the current URL fragment, replace it with `#forum` without adding a history entry. Preserve the locale, university and faculty. On a later visit to a missing `#question-…` link, wait for session restoration before showing the forum and announcing that the question is unavailable.

## 3. Data and implementation

### Shared question operations

Extend the [question helpers](../src/lib/forum/questions.ts) and [demo session provider](../src/lib/demoSession.tsx).

```ts
export type DemoQuestion = CreateQuestionInput & {
  id: string;
  createdAt: string;
  updatedAt?: string;
};

export type UpdateQuestionInput = {
  id: string;
  title: string;
  content?: string;
};

type UpdateQuestion = (input: UpdateQuestionInput) => Promise<DemoQuestion>;
type DeleteQuestion = (questionId: string) => Promise<void>;
```

- Centralize ownership checks. Require a restored, active account, a matching author username and a matching ID in that account's stored questions for the same university. Matching a sample author's username alone is insufficient.
- Enforce ownership again inside each operation. Reject stale, missing and unauthorized targets. Derive the owner from the active session. Never accept a replacement author, university, ID or creation date from the form.
- Update immutably in place. Omit empty details and set `updatedAt` to a UTC ISO timestamp only after a meaningful change. A no-op must leave existing timestamps untouched.
- Delete by filtering the matching ID from the active account's questions. Preserve all other records, profile edits, bookmarks and quiz progress.
- Continue using `sessionStorage` under `kudadalje.accounts.v2`. Restore older questions without an edit timestamp. Ignore invalid optional timestamps while retaining valid questions. Preserve the memory-only warning when storage fails.
- Expose the timestamp through [shared activity](../src/lib/activity.ts). The forum, personal Posts and subsequent Settings JSON exports must derive their data from the same account records. Previously downloaded copies remain unchanged.

### Reusable UI

Extend [ForumQuestionForm](../src/components/universities/ForumQuestionForm.tsx) with create and edit modes. Share field validation, counters, errors and confirmation behavior. Give each instance unique field, description and error IDs.

| Behavior | Create | Edit |
| --- | --- | --- |
| Initial values | Empty | Saved title and optional details |
| Heading | Ask a question | Edit question |
| Primary action | Post question | Save changes |
| Session action | `submitQuestion` | `updateQuestion` |
| Discard prompt | Entered text | Unsaved changes |
| Placement | Standalone form above threads | Inside the selected card |

Share the author actions and delete dialog between [ForumThreadCard](../src/components/universities/ForumThreadCard.tsx) and [DashboardContent](../src/components/profile/DashboardContent.tsx). Keep page-level state for the active editor, pending action and focus destination. Preserve each surface's existing layout. Keep the alert or status region mounted when a card disappears.

### Later integration

Step 12.5 is frontend-only. Proposed future operations are `PATCH /api/forum/questions/:id` and `DELETE /api/forum/questions/:id`. Agree on the final endpoints and errors with the backend developer. The service must establish identity, enforce ownership, validate editable fields and assign modification timestamps.

Task 12 submissions currently have no user-generated replies. Before Task 13 enables them, decide how to preserve other authors' contributions. The recommended future behavior is to retain replies under a localized deletion notice. Leave that behavior out of Step 12.5.

## 4. Localization and accessibility

Extend the existing `universityDetail.json` forum namespace in [Bosnian](../content/locale/bs/universityDetail.json) and [English](../content/locale/en/universityDetail.json). Match keys and placeholders for titles, dates, accessible names and confirmation text. Reuse existing labels where possible.

| Bosnian | English |
| --- | --- |
| Uredi | Edit |
| Obriši | Delete |
| Uredi pitanje | Edit question |
| Sačuvaj izmjene | Save changes |
| Čuvanje… | Saving… |
| Uređeno | Edited |
| Pitanje je ažurirano. | Your question has been updated. |
| Odbaciti izmjene? | Discard changes? |
| Nastavi uređivati | Keep editing |
| Odbaci izmjene | Discard changes |
| Obrisati pitanje? | Delete question? |
| Obriši pitanje | Delete question |
| Brisanje… | Deleting… |
| Pitanje je obrisano. | Your question has been deleted. |
| Odustani | Cancel |
| Ovu radnju nije moguće poništiti. | You cannot undo this action. |
| Pitanje više nije dostupno. | This question is no longer available. |
| Izmjene nije moguće sačuvati. | Couldn’t save your changes. |
| Pitanje nije moguće obrisati. | Couldn’t delete your question. |

Update both Privacy Policy data management sections to explain individual editing and deletion. Preserve the existing section IDs and update the revision date when the wording changes.

## 5. Implementation order and acceptance

| Work | Estimate |
| --- | ---: |
| Extend types, restore logic and ownership helpers | 30–45 min |
| Add session update and delete actions | 30–45 min |
| Reuse the question form for editing | 45–60 min |
| Add author controls and confirmation | 45–60 min |
| Integrate both surfaces, exports and direct links | 30–45 min |
| Complete bilingual text and accessibility checks | 20–30 min |
| Run tests, verify in the browser and document results | 40–75 min |

### Test checklist

- [x] All four roles can manage their own submissions from the forum and Posts. Guests and other accounts cannot. Prewritten examples remain read-only even for matching usernames.
- [x] Direct calls reject missing, deleted and unauthorized IDs without changing other account data.
- [x] Test blank titles, 150/151-character titles, 3,000/3,001-character details, original-language text, multiline input, adding details and clearing them.
- [x] Unchanged saves create no edit marker. Real edits preserve the ID, author, university, creation date, position and link. The marker survives refresh and sign-out.
- [x] Test Cancel, Escape, keeping a draft, discarding changes, switching editors, duplicate actions and retry after a failed write.
- [x] Confirming deletion removes exactly one question from both views, storage and future exports. Cancelling leaves it intact. Check focus after deleting the first, middle and last cards.
- [x] Test a deleted direct link, delayed session restoration, blocked storage, old records and malformed edit timestamps.
- [x] Recheck Task 12 creation, guest login return, bookmark return, faculty navigation, profile visibility, sample replies, SSR and hydration.
- [x] Verify both languages and themes at 360, 390, 768, 1024 and 1440px. Check long titles, keyboard navigation, live regions and the Chrome accessibility tree, focus restoration and touch targets.

### Required checks during implementation

Run from `frontend/` following the [frontend guide](../AGENTS.md).

```sh
npx @biomejs/biome ci .
npm run check
node --test tests/*.test.mjs
npm run build
node --test tests/*.ssr.mjs
git diff --check
```

With Playwright on `NODE_PATH` and the production preview running at `BASE_URL`, run the browser checks and repeat the keyboard and focus journeys.

```sh
node --test tests/forum.browser.mjs tests/universities.browser.mjs tests/legal.browser.mjs
```

Update the [forum](ForumQuestions.md), [dashboard](Dashboard.md), [university](Universities.md) and [legal](LegalPages.md) handoffs. Record actions and verification results in the current branch tracker. Mark Step 12.5 complete in the [priority queue](FrontendPriorityQueue.md) only after implementation and verification. Only developers commit and push.

## Verification · 21 December 2026

On Node 24, Biome CI, TypeScript, 46 unit tests, the production build, 17 SSR tests and the whitespace check passed. The existing quiz PDF bundle size warning remains. The demo-enabled preview passed all 13 forum, university and legal Chrome tests twice. The second run added explicit checks for delayed hydration, selected dashboard section and scroll position.

Keyboard focus, live regions, accessible names and the edit date were checked in Chrome. A listening pass with a physical screen reader remains outstanding. See the [branch tracker](kudadalje-agent-docs/progress/fix/P2-task12.5.md).
