# Phase 4 - Search UI and Navigation

**Gate: implement this phase only after explicit user approval. Stop after its verification.**

## Goal

Turn the existing `SearchPill` input into an accessible, keyboard-friendly autocomplete surface used consistently in the home hero and desktop header.

## Tasks

Keep each numbered task near 50-100 changed lines. Split a task rather than broadening its file scope.

1. In `../../../../../../frontend/src/components/ui/SearchPill.tsx`, add controlled value/change/submit hooks and suggestion state props without breaking the existing dismiss and clear behavior. The form must submit on Enter instead of always preventing submit. Keep Escape behavior: clear text first, then dismiss when empty.
2. Add `../../../../../../frontend/src/components/search/SearchSuggestions.tsx` to render grouped university/program suggestions from the discriminated response. Use `role="combobox"`, `aria-expanded`, `aria-controls`, `role="listbox"`, and `role="option"`; support ArrowUp/ArrowDown, Enter, and Escape. Keep stable dimensions and prevent result loading from shifting the input.
3. Add both language strings to `../../../../../../frontend/content/locale/bs/common.json` and `frontend/content/locale/en/common.json` for result group labels, loading, no results, and recoverable search errors. Keep keys identical and do not place authored UI text directly in components.
4. In `../../../../../../frontend/src/components/header/HeaderSearch.tsx` and `frontend/src/components/header/Header.tsx`, obtain the root loader locale and pass it to the shared search behavior. Close the header search after selection and return focus to the trigger when dismissed.
5. In `../../../../../../frontend/src/components/home/Hero.tsx`, pass the route locale and render the same suggestion component through `SearchPill`. Use existing route helpers for university and program links. Program results must use `programLink(locale, universitySlug, facultySlug, slug)`; university results must navigate to `/{-$locale}/universities/$uni` with the active locale parameter.

## Required Checks

- Test keyboard selection, mouse/pointer selection, Escape, clear, outside dismissal, no-results, loading-with-previous-results, and error states at mobile and desktop widths.
- Confirm `/` displays only Bosnian result labels and `/en` displays only English result labels.
- Confirm a Bosnian query on `/en` can find an English-labelled result and a missing active-language translation never displays the other language.
- Run Biome, `npm run check`, and `npm run build` from `../../../../../../frontend`. Record the result in both trackers.

## Stop Condition

Do not proceed to performance profiling or broad integration verification until the user approves Phase 5.
