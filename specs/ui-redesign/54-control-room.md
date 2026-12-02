# Spec 54 — Organizer control room

**Status:** Done
**Depends on:** Spec 44
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/presentation.tsx`, `../apps/web/src/features/presentation/presentation.css`, `../apps/web/src/features/presentation/presentation.test.tsx`, `../apps/web/src/features/presentation/route.tsx`, `ui-redesign/inventory/54-control-room.md`
**Reuses:** `../packages/contracts/src/lifecycle.ts`, `../apps/web/src/shared/ui/segmented.tsx`, `../apps/web/src/shared/ui/toast.tsx`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

Let one organizer run the room from one screen: move the stage, see who is behind, and close judging only when it is safe.

## Scope

- **Stage console** (ink): on the left, the on-air cue, the team on stage and its project, with no timer. On the right, "Next up" with the pitch chip and name, the live button "Bring <team> on stage", and secondary "Previous", "Clear stage" and "Jump to…" (a dialog listing the teams). Advancing shows the toast "<team> is on stage. Judges see it within 4 seconds."
- **Judges card**: per judge, the name and seat, a progress meter, "N/M", and a badge: "Up to date", or "Owes 04, 12" listing the pitched teams they have not submitted.
- **Close judging card**: the missing ballot count and the rule ("Closing unlocks when every team has three"). The button stays disabled with a lock reason until all ballots are in. When it is enabled, it confirms in a dialog. After closing, the card links to Results and offers "Reopen judging" through the existing lifecycle command.
- **Ballot matrix**: pitch and team rows, a column per judge (a tick when submitted, amber for owed, a dashed box for not yet), and "In N/3". The on-stage row gets the live wash. "All teams" and "Missing only" really filter.
- Setup state: when the event is in `SETUP`, show the start-judging action as it exists today.
- Phones: the console stacks and the matrix scrolls inside its card, never the page.

## Explicit non-scope

- The organizer shell → spec 47.
- The Results screen → spec 56.

## Reuse first

- Use the existing presentation query, presenter commands and lifecycle commands unchanged.

## Steps

1. Rebuild the console, judges card, close card and matrix.
2. Add the jump dialog and the toast.
3. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes. It checks that "Bring … on stage" sends next and shows the toast, that close is disabled with its reason until complete and then confirms, the owes badges, that "Missing only" filters, and that there is no timer text. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Six focused tests passed. Judging, ready, setup and completed were checked at all three sizes. Ready shows all 60 fixture ballots. Owed styling requires the live pitch because no pitch history is available. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
