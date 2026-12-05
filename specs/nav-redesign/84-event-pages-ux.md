# Spec 84 — Control room, Teams, Judges and Results: UX pass

**Status:** Done
**Depends on:** Spec 82
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/presentation.tsx`, `../apps/web/src/features/presentation/presentation.css`, `../apps/web/src/features/presentation/presentation.test.tsx`, `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/organizer-setup/setup.css`, `../apps/web/src/features/organizer-setup/setup.test.tsx`, `../apps/web/src/features/results/results.tsx`, `../apps/web/src/features/results/results.css`, `../apps/web/src/features/results/results.test.tsx`, `nav-redesign/inventory/84-event-pages-ux.md`
**Reuses:** `../design/r2/v3/index.html`, `../design/r3/v3/index.html`, `../apps/web/src/shared/ui/shell.tsx` (spec 82), `DESIGN-SYSTEM.md#event-header`

## Goal

The four per-event screens fit the new navigation, make clear they belong to one event, and read as a polished product.

## Scope

- **Judges** (spec 81 rule 4): head "Judges for <event>" with "Each event has its own judges. Judge IDs from other events don't work here."; empty state "No judges yet" with Add judge; the three seats stay.
- **Teams**: title "Teams"; keep live add/edit/deactivate/delete and the two delete dialogs; empty state with Add team.
- **Control room**: title area no longer repeats the event; keep stage, judges, matrix and close/reopen.
- **Results**: drop the in-page past-event tabs (the header has them); keep podium, table, CSV, print and phone cards.

## UX bar (both screen specs)

Run the impeccable critique on each screen at 1440×900, 1024×768 and 390×844 and fix what it finds. At minimum:

- One clear page title per page; no duplicate event name now that the header shows it (page titles become "Teams", "Judges", "Criteria", "Results", "Control room").
- One primary action per view, placed where the eye ends; destructive actions only in their confirmation dialog.
- Empty states say what to do next with one button (no teams yet → Add team; no judges → Add judge; no criteria → Add criterion).
- Every disabled action shows its reason next to it.
- Consistent spacing rhythm and type scale from DESIGN-SYSTEM.md; tabular figures for counts and scores.
- No page-level sideways scroll at 390 px; touch targets at least 44 px on phones.
- Write the findings and fixes as a table in the spec Log (finding, priority, fix).

## Explicit non-scope

- Events and Criteria → spec 83. The shell → spec 82. Judge-side screens → unchanged.

## Reuse first

- Keep existing behaviour and API calls; change layout, copy and states only.

## Steps

1. Critique the four screens at the three sizes, including a Setup event, a judging event and a completed past event; fix; re-screenshot to `output/nav-redesign/84/`.
2. Update tests for changed text.

## Done when

- [x] `npm test -- apps/web/src/features/organizer-setup/setup.test.tsx` passes, including: the Judges heading names the event and shows the per-event line; an event with no judges shows "No judges yet" with Add judge. [unit]
- [x] `npm test -- apps/web/src/features/results/results.test.tsx` passes with no in-page past-event tabs rendered. [unit]
- [x] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes. [unit]
- [x] The Log holds the findings table and the screenshots exist for the four screens at the three sizes. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Passed 42 focused tests across Teams and Judges (23), Control room (12), and Results (7). Chrome inspected the four screens at 1440 × 900, 1024 × 768, and 390 × 844 using the disposable Setup, Judging, and completed event fixtures. Captures are in [`output/nav-redesign/84/`](../../output/nav-redesign/84/). The browser checks covered the matrix, dialog focus, control sizes including team profile contacts, both team deletion dialogs, CSV download, and print layout.

| Finding | Priority | Fix |
| --- | --- | --- |
| Control room hid its page title, and inactive stage controls explained their state only on hover. | P1 | Make the page title visible. Show a reason beside each locked stage action and emphasize closing only once every required ballot is in. |
| The phone ballot matrix required sideways scrolling, and judge names split inside narrow headers. | P1 | Fit the matrix columns to the phone, label judges by seat with full names available to assistive technology, and put a status key beside the filters. |
| Empty Teams and Judges pages lacked an add action in the empty state. | P1 | Offer a single action in the empty panel and retain the three judge seats. Keep the open editor and its success message through the first save. |
| The Judges heading did not identify the event or explain who could sign in. | P1 | Name the event and explain that its judge IDs are specific to the event. |
| Team name links and form controls had small phone hit areas. Bare ballot counts and red delete icons competed for attention. | P1 | Use 48 px phone targets, label the ballot count, and reserve the destructive style for confirmations. |
| The waiting Results link for a Setup event led to Teams through a redirect. | P1 | Offer the Control room only for the current event. Explain how to start judging on the non-current Setup event. |
| Three tall phone podium cards pushed the standings out of the first viewport. Print included the event navigation. | P2 | Place the winner above the other ranked podium teams on phones. Print the event name and standings without the organizer navigation. |
| The browser detector flagged the approved Geist font, centered ballot glyphs, flush table edges, screen-reader-only clipping and shared event header padding. | P3 | Chrome inspection confirmed the intended typography and table treatment. Shared header padding belongs to the shell. The source detector returned zero findings. |

- **2026-12-05** — Wave 2 passed. The first whole-unit run timed out once in the roster-search test while typecheck, lint and browser captures were running. With the test command running on its own, all 335 tests passed against `pitchrank_test`. Typecheck, lint and build passed.
