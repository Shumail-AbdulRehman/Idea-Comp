# Spec 94 — Control room for any panel size

**Status:** Done
**Depends on:** Spec 91, Spec 92
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/presentation.tsx`, `../apps/web/src/features/presentation/presentation.css`, `../apps/web/src/features/presentation/presentation.test.tsx`, `judge-panels/inventory/94-control-room.md`
**Reuses:** `../apps/web/src/shared/ui/page-head.tsx`

## Goal

Rules 4 and 10 of spec 88 in the Control room.

## Scope

- Remove the hard-coded `judgeCount = 3`; everything uses the live panel (1–20).
- One **ballot block**: "33 of 57 ballots in", progress, and Close judging with its reason under it — replacing the separate Close judging card.
- Judge progress list: name, bar, "11/19", owes chips; scrolls within its panel past 8 judges. No "Seat" labels.
- Ballot matrix: one column per judge with initials headers (full name in the tooltip/accessible name); team column pinned when it scrolls sideways inside its panel; the page itself never scrolls sideways.
- Setup-state copy: "Add at least one judge…" instead of "three".

## Explicit non-scope

- Judges screen → spec 93.

## UX bar

Keep the current look exactly: same tokens, type, colours, radii (see `DESIGN-SYSTEM.md`). Change placement, grouping and copy only. Check at 1440×900, 1024×768 and 390×844 with screenshots saved under `output/judge-panels/<spec>/`, compare with the same page in `output/nav-redesign/86/`, and fix: misaligned actions, detached controls, repeated buttons, sideways scroll, touch targets under 44 px on phones. Put a findings table (finding, fix) in the Log.

## Steps

1. Remove the fixed panel size; merge Close judging into the ballot block.
2. Update tests with 1/7/14 judges.
3. Screenshot and fix.

## Done when

- [x] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes with 1-, 7- and 14-judge fixtures: counts and "missing" filter use the real panel; Close judging is inside the ballot block; no "Seat" text. [unit]
- [x] `grep -n "judgeCount = 3" apps/web/src/features/presentation/presentation.tsx` prints nothing. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 15 Control room tests and 359 full-suite tests passed. Typecheck, lint and build passed. In Chrome, checked all three widths with 14 judges, confirmed a scrollable judge list and pinned team column, and verified zero page-level overflow. Captures are in output/judge-panels/94/.

| Finding | Fix |
| --- | --- |
| The tally and disabled Close judging action were in separate cards | Grouped the count, meter, action and reason in one panel. Scoped the judge-meter grid rule so the phone layout stacks. |
| Judge rows repeated seat numbers and long owed-pitch lists | Used names and compact owes counts. The judge list scrolls inside its panel beyond eight rows. |
| A wide matrix projected screen-reader text beyond the phone viewport | Established a positioned scroll region and pinned the team column. Verified horizontal movement remains inside the matrix. |
