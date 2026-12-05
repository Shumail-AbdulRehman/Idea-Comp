# Spec 88 — Judge panel and UX decisions

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** `../docs/planning/judge-panels/intake.md`, `../multi-event/59-multi-event-decisions.md`

## Goal

Record the product rules for panels of any size and the agreed button/UX fixes, so every later spec builds the same thing.

## Scope

**Judge panels** (intake, 2026-12-05):

1. An event has **1 to 20 judges**. Judging opens with at least one judge, one active team and one criterion.
2. Judges can be **added in Setup and while judging is open**. A judge added during judging owes a ballot for every active team.
3. A judge can be **removed only if they have no submitted ballot** (any status but Completed). Otherwise refuse with the reason; unsent drafts go with the judge.
4. Judging closes only when **every assigned judge has submitted for every active team** (same rule as today, any panel size).
5. Ranking stays **by total**. Results also show **average per judge** (total ÷ judges, one decimal) and each judge's total.
6. "Seat" is internal ordering only; screens never say "Seat N". Judges are shown by name (and initials where space is short).

**Design: keep the current look.** The user rejected a new visual direction. Use the shipped design system unchanged; no new tokens. Fix only placement and UX:

7. **Events in the top bar is an obvious button** (icon + label, button styling) on every organizer page, not grey text.
8. **Page heads:** the page's primary action lines up with the page title on its first line, top-right; on phones it sits under the title at full width.
9. **Event header:** status and "Current event"/"Read only" chips sit right after the event name; Make current is the header's single action on the right.
10. **Control room:** Close judging sits with the ballot count ("33 of 57 ballots in") as one block; its disabled reason stays visible. Judge progress lists any panel size compactly (name, bar, count, owes), scrolling inside its panel beyond 8 judges.
11. **Teams:** one visible row action (Edit); Deactivate/Activate and Delete move into a row menu (kebab) with the same dialogs; the row stays scannable.
12. **Judges:** a table/list of any length (name, login ID with copy, ballots received, actions), Add judge as the page action, "N of 20 judges" counter; removal blocked rows say why.
13. **Events list:** each row is one clear target opening the event; Make current stays a separate button that doesn't trigger the row.

## Explicit non-scope

- Building it → specs 89–96. Browser tests → spec 97. Final check → spec 98.

## Steps

1. Keep this file as the reference.

## Done when

- [x] The 13 rules match the intake answers and the user's design feedback. [static]

## Log

- **2026-12-05** — Recorded from the intake batch and the user's rejection of the r4 prototype.
