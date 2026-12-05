# Spec 73 — Criteria screen

**Status:** Done
**Depends on:** Spec 71
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/criteria/route.tsx`, `../apps/web/src/features/criteria/criteria.tsx`, `../apps/web/src/features/criteria/criteria.css`, `../apps/web/src/features/criteria/criteria.test.tsx`, `multi-event/inventory/73-criteria-screen.md`
**Reuses:** `../design/r3/v3/index.html`, `../packages/contracts/src/criteria.ts` (spec 61), `../apps/web/src/features/organizer-event/event-api.ts` (spec 71), `DESIGN-SYSTEM.md#criteria-list`, `DESIGN-SYSTEM.md#states-and-motion`

## Goal

At `/organizer/events/:eventId/criteria` the organizer manages that event's criteria in the three modes of rule 6 — the approved Criteria (setup) and Criteria (judging) states.

## Scope

- Fetch `GET /organizer/criteria/:eventId` and render the totals strip: count, "Each judge scores out of N", "A team can reach 3N with 3 judges", and "Points locked" when the mode is `wording`.
- **Full mode (Setup)**: Add criterion (appends an editing row), move up / move down (disabled at the ends; sends the full new order), edit in place (name, "What judges look for", highest score select 2–10 with the hint "Judges pick a whole number from 1 to N."), remove (asks for confirmation in a dialog naming the criterion).
- **Wording mode (Judging)**: only the edit icon; the form has name and description only. Head line explains the lock.
- **None (Completed)**: read-only list, no actions (and the shell's read-only banner when not current).
- Every write uses the CSRF token and replaces the list with the response. API errors show inline above the list.
- Motion from DESIGN-SYSTEM.md: the moved rows settle (280 ms), the totals bump; none under reduced motion.
- Inactive criteria from old data are not listed (README Known gaps).

## Explicit non-scope

- The Criteria API → spec 66. Copying criteria → spec 72 (New event).

## Reuse first

- `Button`, `Badge`, native `<dialog>`, `LoadingPage`, `ReadingState`; the spec 71 shell props.

## Steps

1. Build from `design/r3/v3` (#criteria, #criteria?state=live).
2. Test with a mocked `fetch`; compare at the three viewports.

## Done when

- [x] `npm test -- apps/web/src/features/criteria/criteria.test.tsx` passes: in Setup, the totals read "out of 55" for nine 5s and one 10; moving the second criterion up sends the swapped id order; the first row's Move up is disabled. [unit]
- [x] The same file: editing sets the highest score to 10 and sends it; removing asks first and then sends DELETE. [unit]
- [x] The same file: while judging only "Edit wording" buttons exist, the form has no highest-score field, and "Points locked" shows; a completed event shows no action buttons. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — The Criteria screen focused suite passed 7 tests. Authenticated Playwright checks at 1440 × 900, 1024 × 768 and 390 × 844 found no page overflow in Setup, Judging, Completed or the inline editor. Desktop spacing matched after excluding the review strip. The phone layout uses shared 16 px gutters and 44 px controls. Refined the mobile add button, lock text and scorefield wrapping. App and prototype captures are in `output/multi-event/73-criteria/`.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
