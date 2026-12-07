# Spec 10 — Setup checklist and the event root

**Status:** Done
**Depends on:** Spec 08
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/event-setup/setup-checklist.tsx`, `../apps/web/src/features/event-setup/setup-checklist.css`, `../apps/web/src/features/event-setup/setup-checklist.test.tsx`, `../apps/web/src/features/presentation/route.tsx`, `ux-overhaul/inventory/10-setup-checklist.md`
**Reuses:** `../design/r5/v3/index.html`, `../apps/web/src/features/presentation/organizer-frame.tsx`, `../apps/web/src/shared/ui/page-state.tsx`, `../apps/web/src/shared/ui/dialog.tsx`

## Goal

Decision 6: a Setup event's first tab is a five-step checklist that ends in Start judging; the event root route shows the right page for the event's state (invariant 5).

## Scope

- **Event root route** (`presentation/route.tsx`): Setup → `SetupChecklist`; Judging and current → Control room (`PresentationPage`, spec 11); Completed → redirect to Results. Keep `/organizer` → current event root. All routes use `PageState` (`setup` / `control` skeletons). Keep the presenter and lifecycle request wiring here.
- **Checklist** (prototype `#/e/health/setup`): heading "Get <event> ready", help line; steps with number (or green check when done), title, state badge (Done / Next step), one-line status, lock reason when locked, one action:
  1. Teams — "N teams, M active. Pitch order 01–NN." → Review teams / Add team. Done when ≥1 active team.
  2. Judges — "No judges yet. Add 1 to 20…" or "N judges." → Add judge (links to the Judges tab, where Add judge is the page action) / Review judges. Done when ≥1 judge.
  3. Criteria — "N criteria, up to P points per judge." → Review criteria. Done when ≥1 criterion.
  4. Make it the current event — Done when current; locked with "<other> is judging. This unlocks when <other> closes." when another event is judging; action opens `MakeCurrentDialog`.
  5. Start judging — enabled only when 1–4 are done; confirm dialog ("Opens scoring for every judge…"); sends the lifecycle `start` command; on success the root shows the Control room.
- Side panel: readiness "N / 5" with five pips, facts (event, scorecard "N × 1–max", created).
- Only the first not-done step is "Next step".

## Explicit non-scope

- Control room content → spec 11. Teams/Judges/Criteria pages → specs 12–13.

## Reuse first

- Event summary counts (`activeTeamCount`, `judgeCount`, `activeCriterionCount`, `highestCriterionPoints`); `useEvents` to find the judging event; `MakeCurrentDialog`; the existing lifecycle endpoint.

## Steps

1. Root route by state; move routes to `PageState`.
2. Checklist and tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/event-setup/setup-checklist.test.tsx` passes: step states for empty, partly ready and ready events; Make current locked with the other event's name while it judges; Start judging disabled until 1–4 are done, then confirms and sends `start`; only one "Next step". [unit]
- [x] Route behaviour is unit-tested in the same file or a new test beside it: Setup → checklist, Judging → Control room, Completed → Results redirect. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Focused 4/4 passed. Full suite 382/383. The one failure is the obsolete assertion that a non-current Setup event opens Teams in presentation.test.tsx, owned by 11. Spec 11 can update that assertion.

| Finding | Fix |
| --- | --- |
| The former root redirected non-current Setup events to Teams. | The checklist now stays at the root and explains the current-event and start locks. |
| The checklist needed room for long lock reasons on phones. | Actions move below each step and readiness stacks underneath. The 1440 × 900, 1024 × 768 and 390 × 844 captures fit without page overflow. |
| The section counts in the prototype are illustrative. | Readiness and scorecard facts use the disposable event roster and criteria. |

- **2026-12-07** — Typecheck, lint and build passed.

- **2026-12-07** — Cleared the ownership blocker when spec 11 updated the legacy route assertion. Both focused files passed 16/16 and the full suite passed 380/380. The earlier typecheck, lint, build and screenshots remain recorded above.
