# Spec 42 — Redesign decisions

**Status:** Done
**Depends on:** —
**Model:** Light — `claude-haiku-5-5` · `gpt-6-luna` · `gemini-3.5-flash-lite`
**Issue:** —
**Owns:** —
**Reuses:** `../design/r2/README.md`, `../design/r2/v3/NOTES.md`

## Goal

Record what the approved r2 design decides, so the other specs build from settled answers. This spec writes no code.

## Scope

- **Design:** `design/r2/v3` (Results Board) was approved as is on 2026-12-02. It replaces the Stage Desk look on every judge and organizer screen.
- **No pitch clock.** On 2026-12-02 the user said there should be no time shown for each participant. No screen shows how long a team has been on stage, and the API gains no presenter timestamp.
- **Navigation:** a top bar replaces the side rail. Judges get Desk, Teams and Leaderboard. "My evaluations" becomes the Scored filter on Teams, and its old route redirects there.
- **Organizer Results screen:** added. Per-judge totals are visible to the organizer only once the event status is `COMPLETED`. It offers CSV export and print.
- **Unsent scores on the device:** picks the judge has not submitted are kept in this browser's local storage, keyed by competition, judge and team. They are removed after a successful submit. They are never sent before confirmation, so this is not a draft.
- **Display font:** Cabinet Grotesk at weight 800, self-hosted, if its licence allows web embedding. Otherwise Geist at 800. Spec 43 checks the licence and records the outcome.
- Product rules do not change: 3 judges, 10 criteria scored 1–5, final submission, roster lock at start, ranking only with all ballots.

## Explicit non-scope

- Token and font work → spec 43.
- The results endpoint → spec 46.
- The device storage of unsent picks → spec 45.

## Steps

1. Record the decisions above (done in this file).

## Done when

- [x] Every decision above appears in `../design/r2/README.md` or here, with its date. [static]
- [x] No later spec in this set mentions a pitch clock or an on-stage timer except to exclude it. [static]

## Log

- **2026-12-02** — Recorded at planning time from the user's approval ("Approve as is"), the clock removal ("there shouldnt be a time showing for each participant") and the request to implement the design.
