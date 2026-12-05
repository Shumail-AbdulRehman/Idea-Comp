# Spec 83 — Events and Criteria screens: UX pass

**Status:** Done
**Depends on:** Spec 82
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/events/events.tsx`, `../apps/web/src/features/events/events.css`, `../apps/web/src/features/events/events.test.tsx`, `../apps/web/src/features/criteria/criteria.tsx`, `../apps/web/src/features/criteria/criteria.css`, `../apps/web/src/features/criteria/criteria.test.tsx`, `nav-redesign/inventory/83-events-criteria-ux.md`
**Reuses:** `../design/r3/v3/index.html`, `../apps/web/src/shared/ui/shell.tsx` (spec 82), `DESIGN-SYSTEM.md#event-header`

## Goal

The Events and Criteria screens fit the new navigation and read as a polished product.

## Scope

- **Events**: the page is the organizer's home. Current event panel first, with "Open control room"; other events as rows that open the event (the whole row name is a link to the event). Make the Setup/Completed difference obvious. New event dialog unchanged in behaviour.
- **Criteria**: title "Criteria" (the event name is in the header); keep the three modes; empty state with Add criterion.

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

- Teams, Judges, Control room, Results → spec 84.
- The shell → spec 82.

## Reuse first

- Keep the existing behaviour and API calls; change layout, copy and states only.

## Steps

1. Critique both screens at the three sizes; fix; re-screenshot to `output/nav-redesign/83/`.
2. Update tests for changed text and links.

## Done when

- [x] `npm test -- apps/web/src/features/events/events.test.tsx` passes, including: each non-current event's name links to its event page. [unit]
- [x] `npm test -- apps/web/src/features/criteria/criteria.test.tsx` passes, including: the page title is "Criteria" and an event with no criteria shows the empty state with Add criterion. [unit]
- [x] The Log holds the findings table and the screenshots exist for both screens at the three sizes. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — All 15 focused tests passed (7 Events, 8 Criteria). Chrome confirmed the Setup and Completed event-name destinations, modal focus, the event switch lock, and the empty Criteria editor. Chrome also confirmed that first-event creation from an empty list reaches the new event’s Criteria after the event list refreshes, using intercepted list and create requests with the disposable fixture.
- **2026-12-05** — Compared Events and Criteria with the approved r3 preview and reviewed the implemented navigation at 1440×900, 1024×768 and 390×844. [Before and after captures](../../output/nav-redesign/83/) cover Events plus populated Setup, Judging, Completed and empty Criteria. At 390 px the content and dialogs fit the page width, and the measured touch targets were at least 44 × 44 px. The inline Criteria editor and the three mobile dialogs have detail captures in the same folder.
- **2026-12-05** — The Impeccable source scan reported no findings in the four production files. The live overlay flagged only Geist, which is covered by the existing design-system exception, and the shared event-header wrapper on phones. The header content has a visible top inset inside that wrapper, and the shared header belongs to spec 82.

| Finding | Priority | Fix |
| --- | --- | --- |
| Other event names looked like text, and separate buttons obscured the destination of each row. | P1 | Linked the full name and details area to the event root. Setup opens Teams and Completed opens Results. Retained the Setup-only Make current action. |
| The current-event cue relied on a red dot to communicate live judging, and mobile counts wrapped unevenly. | P2 | Added a text status chip and put the four counts into a two-column layout on phones. |
| Organizers learned the switching limit only after opening the dialog. | P2 | Put the timing hint beside Make current and reused the event header’s confirmation dialog for the detailed lock reason. |
| An empty Criteria page showed zero-score totals and a bare row. | P1 | Replaced the empty list and totals with a panel that explains the next step and contains the only Add criterion button. |
| The reorder boundary had no visible reason, and repeated red buttons competed with the scorecard. | P2 | Put a reason below the boundary controls and used the destructive color on the confirmation button. |
| An unsuccessful save appeared above the list, away from the edited row, and judging-mode edit icons had no visible label. | P2 | Placed errors beside the draft and labeled the live action Edit wording. |
| The small-screen New event fields were shorter than the touch target and the page-head grid could affect dialog copy. | P2 | Applied the shared mobile target size to the fields and kept the dialog in one column outside the page head. |

- **2026-12-05** — Wave 2 passed. The whole unit suite passed all 335 tests against `pitchrank_test`. Typecheck, lint and build passed.
