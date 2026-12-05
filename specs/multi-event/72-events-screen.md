# Spec 72 — Events screen

**Status:** Done
**Depends on:** Spec 71
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/events/route.tsx`, `../apps/web/src/features/events/events.tsx`, `../apps/web/src/features/events/events.css`, `../apps/web/src/features/events/events.test.tsx`, `multi-event/inventory/72-events-screen.md`
**Reuses:** `../design/r3/v3/index.html`, `../apps/web/src/features/organizer-event/event-api.ts` (spec 71), `../apps/web/src/shared/ui/panel.tsx`, `../apps/web/src/shared/ui/badge.tsx`, `DESIGN-SYSTEM.md#events-list`, `DESIGN-SYSTEM.md#dialogs`

## Goal

At `/organizer/events` the organizer sees the current event, every other event, creates a new one and makes a Setup event current — as in the approved design's Events, No events, New event and Make current states.

## Scope

- Route `/organizer/events` inside `OrganizerFrame`, with the bar showing the current event (or "No event" when there is none).
- **Current event panel** with the facts and "Open control room →" to its control room.
- **Other events** rows: completed → "View results" (its results page); Setup → "Set up" (its Criteria page) and "Make current".
- **Make current**: a confirmation dialog naming both events. While the current event is judging the primary is disabled with the lock reason "Available once <current> is completed." An API refusal shows its message in the dialog.
- **New event** dialog: name (required), edition (optional), criteria source as two choice cards — copy from a chosen earlier event (select lists every event with its criteria count and highest-score range) or start with none. On success go to the new event's Criteria page.
- **Empty state** when there are no events.
- Loading uses `LoadingPage` (`roster` layout); errors use `ReadingState`.
- Deleting or renaming events is not offered (README Open questions).

## Explicit non-scope

- Criteria editing → spec 73. Control room → spec 74. Results → spec 76.

## Reuse first

- Native `<dialog>` as in `organizer-setup/setup.tsx`; `Button`, `Badge`, `Panel`.
- All data through the spec 71 hook and mutations.

## Steps

1. Build the screen and dialogs from `design/r3/v3` (#events, #events?state=empty).
2. Test with a mocked `fetch`.
3. Compare at the three viewports; note differences in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/events/events.test.tsx` passes: the current event is shown first with its ballot count; a completed row links to its results and a Setup row offers Set up and Make current. [unit]
- [x] The same file: New event posts the name, edition and "copy from" id, then navigates to the new event's Criteria page; an empty name keeps the dialog open with an error. [unit]
- [x] The same file: Make current is disabled with the lock reason while the current event is judging, and posts when it is not; with no events the empty state and its New event button render. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — The Events screen focused suite passed 7 tests. Playwright captured the list, empty state, New event and locked Make current at 1440 × 900, 1024 × 768 and 390 × 844 with no page or dialog overflow. Empty-list data was intercepted in the real app for capture. App rows use taller mobile controls, show recorded dates and seeded winners, and omit unusable event tabs when the list is empty. The shared switcher truncates long labels at narrower widths. App and reference captures are in `output/multi-event/72-events-*.png`.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
