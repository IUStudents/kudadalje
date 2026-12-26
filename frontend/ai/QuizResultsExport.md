# Task 11 · Quiz result sharing

## What students can do

Open Share from a completed quiz. The current [dashboard](Dashboard.md#current-sign-in-and-dashboard) lists saved summaries without the Share action. The same native dialog opens as a bottom sheet below 640px and a centered panel above. It follows the site theme. The downloaded files use a fixed light palette.

| Action | Availability | Contents and behavior |
| --- | --- | --- |
| Copy link | Signed-in members only | Lazily saves the completed quiz result via `POST /api/quiz/results` (cached per attempt, expires after 90 days) and copies the anonymous localized `/quiz/results/:id` URL. Falls back to manual copy when the clipboard is blocked. |
| Copy results | Everyone (guests & members) | Copies the short plain-text summary. If the clipboard is blocked, focus the read-only field to select the text. |
| Share directly | Signed-in members only | Sends the interest title and three occupations (plus the share URL if already saved) to the device share sheet. Cancellation leaves the dialog open. Unavailable or failed shares fall back to copying text. |
| Download as PDF | Everyone (guests & members) | A4 report with selectable text, centered translucent `favicon.svg` watermark behind content on every page, interest descriptions, six ranked scores, three occupations with one study program each, reasons, matching subjects, preference warnings and attribution. Long reports continue on another page. |
| Download as PNG | Everyone (guests & members) | Anonymous 1080 × 1350px card with the `favicon.svg` KD emblem in the top-right corner inline with `KudaDalje.info`, six scores and three occupations with one study program each. Balanced interests get a short notice. |

The dialog identifies named reports before download. Signed-in `user` and `student` accounts (and legacy demo student accounts) include their name on PDF reports created from `/quiz`; shared result links (`/quiz/results/:id`), guests, alumni, experts, moderators and admins receive anonymous reports. Filenames, metadata, images and shared text omit account details. Downloads remain on the device until removed by its owner. Shared result links are public to anyone with the unguessable 16-character ID, return anonymous data only (no owner details), expire after 90 days (`410 Gone`), and carry `noindex`.

## Data flow

[QuizResults](../src/components/quiz/QuizResults.tsx) reads the current completion. [ProfileQuizResults](../src/components/profile/ProfileQuizResults.tsx) uses the saved completion even during a retake. Both feed the existing scoring output into the [localized summary](../src/lib/quiz/resultSummary.ts). The student name travels separately to the PDF renderer. Occupations come from the API, so Share appears once they load.

[ShareResults](../src/components/quiz/ShareResults.tsx) opens the native dialog, restores focus and ignores pending file generation after close. It retains a temporary download link for browsers needing a second tap. Closing or replacing the link releases the object URL. Both components use the current URL locale and the paired `quiz.json` dictionaries, independent of account preferences.

- [PDF](../src/lib/quiz/export/pdf.ts) dynamically loads `pdf-lib` and `@pdf-lib/fontkit`, embeds font subsets and measures each block. A name outside the font repertoire uses browser rendering for its row. A detected missing glyph produces a localized error.
- [PNG](../src/lib/quiz/export/png.ts) draws the summary directly on a canvas. Check the longest occupation names in both languages when editing the occupations.
- [Fonts](../src/lib/quiz/export/fonts.ts) load same-origin Vite assets on demand and retry failed fetches. Static files come from [Crimson Text](https://github.com/google/fonts/tree/main/ofl/crimsontext) and [Roboto](https://github.com/googlefonts/roboto-2/tree/main/src/hinted). Retain the [license files](../public/assets/licenses/) in production.
- The production PDF module is about 506 kB gzipped and triggers Vite's chunk-size warning. Verify it loads only after selecting PDF. The three font assets total about 1.14 MB before compression and are shared by both renderers.

## Verification · 2026-12-20

From `frontend/` with Node 24, run the [frontend checks](../AGENTS.md), `node --test tests/*.test.mjs` and, after the build, `node --test tests/*.ssr.mjs`. Start the built frontend with `npm run start`. With Chrome installed and Playwright on `NODE_PATH`, run `node --test tests/quizExport.browser.mjs tests/legal.browser.mjs`. Set `BASE_URL` for a different local origin and `EXPORT_DIR` to an existing temporary directory to keep demo downloads and screenshots for review.

- Passed Biome, typecheck, production build, 33 unit tests, 16 SSR tests and nine Chrome tests including the legal suite.
- Checked both locales, themes and entry points from 360 to 1440px. Exercised keyboard focus, Escape, duplicate activation, closing during generation, blocked fonts, retries, native sharing mocks, clipboard denial and manual copy.
- Verified the saved result during a retake and identity handling across all four roles. Matching guest and dashboard PNGs were identical. Parsed ten sample PDFs independently, checked A4 size, embedded fonts, extracted Bosnian letters, names and anonymous metadata. Inspected rendered pages, including a two-page overflow case.
- Still to check on hardware: iOS Safari and Android Chrome share sheets, file saving, and spoken screen reader announcements. Browser automation simulates native sharing.

See the [branch tracker](kudadalje-agent-docs/progress/fix/P1-task11.md) for the execution record.
