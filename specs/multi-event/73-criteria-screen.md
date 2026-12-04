# Spec 73 — Criteria screen

**Status:** Not started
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

- [ ] `npm test -- apps/web/src/features/criteria/criteria.test.tsx` passes: in Setup, the totals read "out of 55" for nine 5s and one 10; moving the second criterion up sends the swapped id order; the first row's Move up is disabled. [unit]
- [ ] The same file: editing sets the highest score to 10 and sends it; removing asks first and then sends DELETE. [unit]
- [ ] The same file: while judging only "Edit wording" buttons exist, the form has no highest-score field, and "Points locked" shows; a completed event shows no action buttons. [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
