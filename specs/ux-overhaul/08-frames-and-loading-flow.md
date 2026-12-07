# Spec 08 — Frames keep the shell mounted

**Status:** Not started
**Depends on:** Spec 04, Spec 05
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/organizer-frame.tsx`, `../apps/web/src/features/presentation/organizer-frame.test.tsx`, `../apps/web/src/features/session/judge-frame.tsx`, `../apps/web/src/features/session/judge-frame.test.tsx`, `../apps/web/src/features/organizer-event/event-api.ts`, `../apps/web/src/features/organizer-event/event-api.test.tsx`, `../apps/web/src/shared/ui/page-state.tsx`, `../apps/web/src/shared/ui/page-state.test.tsx`, `ux-overhaul/inventory/08-frames-and-loading-flow.md`
**Reuses:** `ARCHITECTURE.md#invariants-added-by-this-set`, `DESIGN-SYSTEM.md#skeletons`, `../apps/web/src/shared/ui/shell.tsx`, `../apps/web/src/shared/ui/loading.tsx`, `../apps/web/src/shared/http/refresh.ts`

## Goal

Fix the loading bugs at their source (decision 9, invariants 1–4): the bar and tabs stay on screen across navigation, pages show only their own skeleton on first load, and the tab row shows Live / Reconnecting.

## Scope

- **OrganizerFrame / OrganizerShell:** render the spec 04 shell as soon as the session is known; event-specific parts (switcher label, tabs, lifecycle) render from the cached event summary and fill in when it arrives. Same element tree on every organizer route so React keeps it mounted. Switcher items come from `useEvents`; "All events" → Events page.
- **Tabs by state** (DESIGN-SYSTEM Top bar): Setup → Setup (event root), Teams, Judges, Criteria; Judging → Control room (event root, live dot), Teams, Judges, Criteria, Results; Completed → Results, Teams, Judges, Criteria. Counts from the summary (teams, judges, criteria). Context word: Current event / Not current / Read only.
- Make current moves out of the header: keep `MakeCurrentDialog` exported for spec 10; remove the header action.
- **JudgeFrame:** same idea; tabs Desk, Teams (with "N owed" from the dashboard), Leaderboard; non-interactive event pill.
- **PageState** (new, `shared/ui/page-state.tsx`): given a React Query result, a skeleton key and a render function → skeleton while there is no data (delay from spec 05), the existing `ReadingState` on a first-load error, content otherwise; on a failed refetch with data kept it reports "reconnecting since T" to a freshness context the shell reads; success reports "live". Never shows a skeleton when data exists.
- **Parallel loading:** page queries start without waiting for the event summary where their keys allow it (keys may use the event id from the URL); log any remaining waterfall in the Log.
- Keep `ReadingState` and `eventLabels` exports working. Old `LoadingPage withShell` callers keep compiling until their screen spec moves them to `PageState`.

## Explicit non-scope

- Moving each route onto `PageState` → specs 09–19 (each owns its `route.tsx`).
- Event root content (Setup checklist vs Control room) → spec 10.

## Reuse first

- `useOrganizerEvent`, `useEvents`, `eventPaths`, `eventRefresh`; `WorkspaceShell` from spec 04; skeletons from spec 05.

## Steps

1. PageState + freshness context with tests.
2. Organizer and judge frames; tabs by state; event-api tweaks (parallel keys, summary cache reuse).
3. Run the app: switch tabs and confirm the bar never blinks (record a short note per role in the Log).

## Done when

- [ ] `npm test -- apps/web/src/shared/ui/page-state.test.tsx` passes: no data → skeleton after 200 ms; data present while refetching → content, no skeleton; failed refetch with data → content stays and freshness reports reconnecting; first-load error → ReadingState with retry. [unit]
- [ ] `npm test -- apps/web/src/features/presentation/organizer-frame.test.tsx` passes: tabs for Setup, Judging and Completed events match DESIGN-SYSTEM; switching between two routes keeps the same shell DOM node (no remount); no Make current button in the header. [unit]
- [ ] `npm test -- apps/web/src/features/session/judge-frame.test.tsx` passes: Desk/Teams/Leaderboard tabs with the owed count; shell stays mounted across judge routes. [unit]
- [ ] `npm test -- apps/web/src/features/organizer-event/event-api.test.tsx` passes. [unit]
- [ ] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
