# Task 12 · University forum questions

> **Task 13 · 25 December 2026.** [Forum integration](ForumReplies.md) supersedes the demo workflow below. Questions persist in PostgreSQL. Authors manage open questions in the forum and Dashboard → Posts. Edits check the content revision. Deletion clears the question and keeps existing replies in a closed discussion. The previous test record documents the tab-local prototype.

## Student experience

All four signed-in roles can open **Ask a question** above the threads on a university page. Guests follow the sign-in prompt. Opening a demo profile returns them to the same university, language and valid faculty selection with the title focused. Ordinary login and bookmark returns keep their own destinations.

- Require a nonblank title up to 150 characters. Details are optional up to 3,000 characters. Trim surrounding whitespace, preserve internal line breaks and display submissions as plain text in their original language.
- Keep the draft while switching faculties. Ask before discarding typed text via Cancel or Escape. Leaving the university or switching users clears the draft.
- Post once, announce the result and focus the new question. Failed submissions keep the draft. Show submissions newest first above the existing examples. Title-only questions have no empty content block.
- The author's Posts and account JSON download use the same activity data. A Posts link targets the exact question after session restoration. Comments and voting remain Tasks 13 and 14.

## Implementation and verification plan

1. Extend the tab-local account model, restore old accounts safely and share validation between form and write action.
2. Merge submitted questions with catalog threads, preserve author visibility and wire the forum, dashboard and login return flow.
3. Localize labels, feedback and demo disclosures. Check keyboard use, both themes and BS/EN from 360px.
4. Exercise account isolation, storage failures, export, direct links, server rendering, faculty navigation and existing sample replies. Run the frontend checks and record results in the [branch tracker](kudadalje-agent-docs/progress/fix/P2-task12.md).

## Data flow

[ForumQuestionForm](../src/components/universities/ForumQuestionForm.tsx) passes a university slug, title and optional content to the asynchronous session action. [Question helpers](../src/lib/forum/questions.ts) validate the catalog reference, normalize text and assign a stable question UUID and UTC timestamp. Each entry belongs to its account in `kudadalje.accounts.v2`. The route language controls the interface. It never replaces the student's text.

An older account starts with an empty questions list. Restore skips malformed questions and duplicate IDs. Questions survive refresh and sign-out in the same tab. Guests and other demo accounts can read them there. A fresh independent tab starts with the example discussions. If storage fails, the current page warns that changes may disappear on refresh.

[Shared activity](../src/lib/activity.ts) derives forum threads, personal Posts and exported activity. The original sample identity remains the fallback for restricted authors. Deactivation preserves questions and hides the profile. Deletion removes the account and its activity. The dashboard link uses the current locale, university slug and stable thread fragment. The forum restores focus after the account data becomes available.

## [Step 12.5](Step12.5.md) · Managing questions

All four demo roles can edit or permanently delete their own submissions on university cards and in Dashboard → Posts. The active account must own the stored question for that university. Guests, other authors and prewritten examples have no controls. Replies and public profiles stay read-only.

- [Question management](../src/components/universities/QuestionManagement.tsx) coordinates one form per page, discard prompts, confirmation, feedback and keyboard focus. Saving uses the posting limits. Clearing details removes the field. Failed writes leave the form or confirmation available for retry.
- The session checks the active account and question again on each write. Edits preserve the original ID, university, author, date and order. Only a meaningful change sets the UTC `updatedAt`. Restore accepts older entries and skips malformed edit timestamps. Posts and future JSON exports reflect the latest saved version.
- Deletion removes one record. Focus moves to the next card, the previous card or the empty view’s action. Deleting the linked question replaces its fragment with `#forum`. A later visit to a missing question announces its absence after tab data loads.

## Future forum service

Replace the demo operations with authenticated creation, editing and deletion. Agree on ownership checks and timestamp assignment on the server. Decide how to preserve other authors’ replies before Task 13. Agree on endpoint paths, field limits, optional details and error responses with the backend developer. The server must establish the author and role, validate permissions and university membership of the thread, and return a stable question ID and timestamp. Fetch public discussions by university and private activity by authenticated owner. Preserve original text. Revisit storage disclosures, reporting, moderation and privacy before enabling shared publishing.

## Verification · 20 December 2026

From `frontend/` on Node 24, Biome CI, `npm run check`, 38 unit tests, `npm run build`, 17 SSR tests and `git diff --check` passed. The production build retains the existing quiz PDF chunk warning.

With Playwright on `NODE_PATH` and the production server on `BASE_URL`, run `node --test tests/forum.browser.mjs tests/universities.browser.mjs tests/legal.browser.mjs`. All seven tests passed. The five forum scenarios passed three consecutive runs after fixing delayed focus that could interrupt fast keyboard input.

- Checked submit, title-only cards, cancellation, retry, duplicate submission, login return, bookmarks, faculty changes, nested sample replies, dashboard links, export, account deletion, restricted authors and blocked storage.
- Checked both languages and themes in Chrome at 360, 390, 768, 1024 and 1440px. Reviewed mobile screenshots and verified keyboard focus, accessible names, required states, the browser accessibility tree and touch targets.
- A manual screen reader listening pass on physical devices remains outstanding.

## Step 12.5 verification · 21 December 2026

With `VITE_SHOW_DEMO_ACCOUNTS=true`, all 13 production browser checks passed twice. Coverage includes both surfaces and all four roles, BS and EN, light and dark themes, 360 to 1440px, failed writes and retries, storage failure, keyboard focus, delayed hydration and JSON exports. See the [verification record](Step12.5.md#verification--21-december-2026) for build and accessibility details.
