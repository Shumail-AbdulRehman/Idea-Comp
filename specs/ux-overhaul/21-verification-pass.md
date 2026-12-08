# Spec 21 — Verification pass

**Status:** Done
**Depends on:** 00-20
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `ux-overhaul/INVENTORY.md`, `ux-overhaul/PROGRESS.md`, `ux-overhaul/inventory/21-verification-pass.md`
**Reuses:** `ux-overhaul/inventory/`, `../docs/planning/ux-overhaul/intake.md`, `../design/r5/gallery.html`

## Goal

Prove the overhaul from a clean install, against spec 00 and the approved design.

## Scope

- Clean install; typecheck, lint, build, whole unit suite, whole browser suite; real counts in the Log.
- Re-check every `Done when` of 01–20 and the 11 decisions of spec 00 in the running app; log mismatches.
- Loading audit: on every page, confirm the bar never remounts on navigation, the page's own skeleton appears only on first load (≥200 ms), refetches never show a skeleton, and the old layout-name mapping from spec 05 is gone (no `withShell`, no generic layouts).
- Duplication sweep: no second menu/drawer/dialog implementation outside `shared/ui`; no raw colours outside tokens.css; `needsMemberReview` UI gone.
- Final screenshots of every page at 1440×900, 1024×768 and 390×844 to `output/ux-overhaul/21/`, compared side by side with `design/r5/gallery.html`; list any difference.
- Fold inventory fragments into `INVENTORY.md`; set every row in `PROGRESS.md`.

## Explicit non-scope

- Deploying → README Known gaps (the operator deploys with the user's OK).

## Reuse first

- The spec 20 suite and its screenshots.

## Steps

1. Clean install and both suites.
2. Re-checks, audits, screenshots.
3. Fold inventory and the tracker.

## Done when

- [x] From a clean install, `npm test` and `npm run test:e2e` both pass with 0 failures; counts in the Log. [suite]
- [x] Every `Done when` of 01–20 and every decision of spec 00 is re-checked; mismatches logged. [static]
- [x] Loading audit and duplication sweep done with results in the Log. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Clean install with `npm ci --no-audit --no-fund`, then 380/380 Vitest tests across 51 files, typecheck, lint, build and 58/58 Playwright tests, including 15/15 overhaul flows. The two suites used their disposable PostgreSQL databases. Unit tests used two workers and browser checks used one Chromium worker.
- **2026-12-08** — Reviewed 45 final captures in `output/ux-overhaul/21/`, one per viewport for each of the 15 gallery entries. Reused the clean-run spec 20 captures and checked their pixel dimensions and lack of horizontal page overflow. Compared the app with the matching approved gallery references side by side.
- **2026-12-08** — The spec validator reported one stale reference and 59 warnings across 22 specs. Spec 06 names the original judge strip in `Reuses`; spec 15 deliberately removed that file after switching the Desk to the shared component. The static check confirmed the removal and found no callers.

### Acceptance recheck

| Specs | Evidence from the clean run and rendered app |
| --- | --- |
| 01–03 | Token and overlay tests passed. Source checks confirmed browser surfaces and reduced-motion keyframes. Results contract and database-backed API tests passed for Setup, Judging and Completed. The duplicate Make current dialog appears below. |
| 04–06 | Shell, skeleton and run-of-show tests passed. Both roles rendered the shared bar and pitch strip. The session fallback remains and is recorded below. |
| 07–08 | Shared sign-in field, both role redirects, first-load and error tests passed. Browser checks covered cached navigation, the delayed Teams query, and stale Control room data during reconnect. |
| 09–11 | Events creation, named Setup locks, the Setup-to-Control transition, stage commands, chase updates and close rules passed. The lifecycle fixture exercised Setup, Judging and the redirect to Final results. |
| 12–14 | Team drawer save, original notes, judge credentials and removal rules, wording-only criteria edits, provisional results and final-only export passed. `setup.tsx` is 144 lines. |
| 15–17 | Desk owed links, filtered judge roster and legacy redirect, team brief actions and member data passed. The retired `dashboard/run-of-show.tsx` file has no callers. |
| 18–19 | Keyboard scoring, draft persistence, review, phone dock, immutable submission, ranked totals and waiting actions passed. |
| 20 | All 58 browser tests passed. Flow 15 captured the 15 screen states at all specified sizes. |

| Spec 00 decision | Result |
| --- | --- |
| 1 | Shipped theme tokens and Geist/Cabinet Grotesk verified. The gallery comparison below records layout and state differences. |
| 2 | Review badge and filter absent. Browser flow 07 verifies the original notes in the drawer. |
| 3 | Owed-ballot strip opens scoring for the named team and clears after submission. |
| 4 | Desktop scorecard retains its columns and keyboard scoring. Phone dock, review and submit passed. |
| 5 | One shared bar and contextual tabs. The organizer Events listing intentionally has no event tabs. |
| 6 | Setup shows five readiness steps. The named current-event lock and Start judging flow passed. |
| 7 | Stage commands, live pitch strip, chase updates, close guard and matrix filter passed. |
| 8 | Incomplete teams wait while fully scored teams rank. Closing opens final results with export. |
| 9 | Cached page content and shell survive refetch. Slow signed-in entry still uses the legacy session fallback before the first page skeleton. |
| 10 | Mixed-scale browser coverage exercised a 10-point criterion and true maxima. |
| 11 | Browser/API coverage verifies final ballots, current-event access and the 12-character password validation. The stage and scorecard retain their untimed workflow. |

### Loading and duplication

- All 14 authenticated views showed the expected busy skeleton inside the shell with a delayed first data response. The first page skeleton appeared 206–249 ms after the matching request began. A delayed poll produced zero new skeletons in each view, and the loaded heading and bar remained mounted. Four supplementary probes covered sign-in, both roles' navigation, and the approved files on disk.
- The same bar node stayed mounted across every tested organizer and judge navigation. Event tabs stayed mounted across organizer event routes and are omitted on Events. Judge tabs stayed mounted across Desk, Teams, Brief, Scorecard and Leaderboard.
- The slow session check exposes the `LoadingPage` adapter in both frames. Events, Judges, empty Judges and Criteria first show the Teams shape, and Setup first shows Control. These fallbacks appear before the signed-in shell. The selected page's own skeleton follows once its data query starts. The legacy layout mapping and `withShell` therefore remain.
- Signed-out Sign in renders the form immediately and an inline status during the delayed credential request. The gallery also illustrates a sign-in skeleton.
- Shared `Menu` and `Drawer` cover their feature uses. Setup's `MakeCurrentDialog` still invokes the native dialog directly from `organizer-frame.tsx`. Authored frontend source had no raw colour literals outside `tokens.css` and no `needsMemberReview` UI.

### Gallery differences

| Views | Differences observed |
| --- | --- |
| Events and Setup | Events uses a full-width New event action and a two-by-two stat grid on phones. Setup uses an empty event in the fixture and retains the five-step structure. |
| Control room and Desk | The stage and action panels stack on phones. The shorter fixture has five pitches and zero owed ballots in the screenshot. Separate browser flows exercise the chase panel and the judge's owed strip. |
| Organizer Teams and Judges | CSV import is Setup-only. Judge rows use neutral active pills and retain masked IDs and progress on phones. Empty Judges omits the prototype's explanatory paragraph. |
| Criteria | Two-digit criterion ordinals wrap at 390 px. This remained after the verification pass. |
| Provisional and Final results | The fixture's ties share rank and expand the podium when more than three teams share its qualifying ranks. Final for the current event keeps Reopen judging. At 390 px the narrow standings table wraps the word “Total”. |
| Judge Teams and Brief | Judge Teams stacks filters over the search field on phones and retains the ballot action. Brief groups the real registration fields and retains contact links inside the roster. Its contents column is visible at 1440 px and hidden at 1024 and 390 px. |
| Scorecard and Leaderboard | The phone scorecard collapses the summary to the team and scoring dock. The phone Leaderboard keeps totals and places progress bars on a separate line. |
| Sign-in | The credential form retains the password reveal. The prototype's live-event caption has no data source on the signed-out screen. |
