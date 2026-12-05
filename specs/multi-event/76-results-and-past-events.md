# Spec 76 — Results per event and the past-event view

**Status:** Done
**Depends on:** Spec 68, Spec 71
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/results/route.tsx`, `../apps/web/src/features/results/results.tsx`, `../apps/web/src/features/results/results.css`, `../apps/web/src/features/results/results.test.tsx`, `multi-event/inventory/76-results-and-past-events.md`
**Reuses:** `../design/r3/v3/index.html`, `../apps/web/src/features/organizer-event/event-api.ts` (spec 71), `../apps/web/src/features/results/results-csv.ts`, `../apps/web/src/shared/ui/segmented.tsx`, `DESIGN-SYSTEM.md#read-only-banner`

## Goal

`/organizer/events/:eventId/results` shows any event's final results, and for a past event it is the landing page of the read-only view — the approved Past event state.

## Scope

- Route `/organizer/events/:eventId/results`, fetching `GET /results/:eventId`. Legacy `/organizer/results` redirects to the current event's results.
- Not completed: today's waiting state.
- Completed: today's podium, table, CSV and print, unchanged, using the real maximum the API sends.
- **Past event** (completed and not current): the shell shows the banner and no main tabs (spec 71). Under the page head, a segmented control Results · Teams · Judges · Criteria linking to that event's pages (which render read-only by their own specs).
- The phone layout keeps today's labelled cards, so the table never scrolls sideways at 390 px.

## Explicit non-scope

- The results API → spec 68.
- Read-only Teams, Judges and Criteria pages → specs 75, 73.

## Reuse first

- Keep `FinalResults`, `ResultsWaiting` and `results-csv.ts`; change data wiring and add the in-page tabs only.

## Steps

1. Re-route to the event id; add the redirect and the past-event tabs.
2. Update tests; compare the Past event state at the three viewports.

## Done when

- [x] `npm test -- apps/web/src/features/results/results.test.tsx` passes: `/organizer/events/<id>/results` requests `/results/<id>` and shows that event's winner; a 409 shows the waiting state. [unit]
- [x] The same file: a completed non-current event shows the Results/Teams/Judges/Criteria tabs linking to that event's pages; the current event does not show them; `/organizer/results` redirects to the current event's results. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Started in W4 after the W3 gate.
- **2026-12-05** — The Results screen focused suite passed 6 tests. Authenticated Playwright verified the legacy redirect, live waiting state, archive print layout and no page or standings overflow at 1440 × 900, 1024 × 768 and 390 × 844. The archive retains the existing podium, percentage and ballot-count caption. The current-results screenshot used a browser-only current-flag override for real completed data. Mobile judge names wrap in full. App and reference captures are in `output/multi-event/76-*.png`.

- **2026-12-05** — The W4 gate passed with 332 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
