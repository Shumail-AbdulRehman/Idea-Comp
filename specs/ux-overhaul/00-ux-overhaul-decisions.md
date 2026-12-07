# Spec 00 — UX overhaul decisions

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** `../docs/planning/ux-overhaul/intake.md`, `../design/r5/v3/index.html`, `../design/r5/v3/NOTES.md`

## Goal

Record what the user asked for and approved on 2026-12-07, so every later spec builds the same product.

## Scope

Decisions (the source for specs 01–21):

1. **Look:** the shipped palette and fonts stay. Structure, flow and loading change, as drawn in `design/r5/v3` (approved 2026-12-07: "approve the deisgn just wriite the specs and dont impment it").
2. **Remove** the "Member details need review" badge and the "Needs review" filter on organizer Teams. The underlying data and import notes stay.
3. **Keep** the judge "You still owe N ballots" warning, now with a Score link per owed team.
4. **Keep the scorecard layout** (summary left, criteria with score buttons right, keys 1–5, review then submit). Restyle only; on phones the total and Submit dock at the bottom.
5. **Navigation:** one bar (logo, event switcher, account) and one tab row (counts, lifecycle track, freshness). No breadcrumb, no event header block, no repeated page title.
6. **Setup tab** for Setup events: a five-step checklist (Teams, Judges, Criteria, Make current, Start judging), each with its state, action and lock reason. Make current leaves the event header and the Events rows. Start judging moves here from the Control room.
7. **Control room:** stage panel (next action is the one red button; Clear stage in a ⋯ menu), run-of-show strip, Who to chase (judges with owed ballots and exactly which teams), ballot tally with Close judging and its lock reason, ballot matrix with Missing only filter.
8. **Results while judging** ("Standings so far"): only teams with every ballot in are ranked (by total; ties share a rank); the rest are listed as waiting. Final results unchanged.
9. **Loading:** shell never unmounts; one skeleton per page; skeleton only on first load after 200 ms; refetch never shows a skeleton; Live / Reconnecting mark in the tab row.
10. **Score scale** comes from each criterion's highest score (2–10), not a fixed 1–5; the prototype shows 1–5 because RIXON uses it.
11. **No new product rules:** submitted ballots stay final; no timers; judges see only the current event; passwords stay ≥12 characters.

## Explicit non-scope

- Tokens and motion → spec 01. Screens → specs 04–19. Tests → specs 20–21.

## Reuse first

- The prototype and its notes are the reference; do not invent screens it does not show.

## Steps

1. Recorded from the intake and the approval message.

## Done when

- [x] Decisions recorded and approved by the user on 2026-12-07. [static]
- [x] `python3 .ai/plan-project/scripts/validate-specs.py specs/ux-overhaul` reports 0 errors. [static]

## Log

- **2026-12-07** — Recorded from the intake (docs/planning/ux-overhaul/intake.md) and the approval of design/r5/v3. Validator run saved to docs/planning/ux-overhaul/validator.md.
