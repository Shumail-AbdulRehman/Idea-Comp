# Spec 59 — Many-events decisions

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** `../docs/planning/multi-event/intake.md`, `../design/r3/README.md`

## Goal

Record the product rules for many events so every later spec builds the same thing. Decisions only; no code.

## Scope

Decided with the user on 2026-12-04 (intake) and in the approved design `design/r3/v3`:

1. **Many events, one current.** The organizer creates events. Exactly one event is current. Judges only ever see the current event. Every other event stays readable to the organizer.
2. **Make current** is allowed only for an event in Setup, and only while the current event is not judging. A completed event cannot become current again. The first event ever created becomes current by itself.
3. **New event** starts in Setup with a name and an optional edition. Its criteria are either copied from any earlier event (names, descriptions, order and highest scores) or empty. Teams and judges are never copied.
4. **Judges are fresh per event.** Adding a judge to an event creates a new judge account with a new ID. A judge of a non-current event who signs in sees "This event has ended" (completed) or "This event hasn't opened yet" (Setup), and nothing else.
5. **The panel stays three judges per event.** A variable panel size is out of this set (see README Open questions).
6. **Criteria.** Setup: add, edit, reorder, remove, and set each one's highest score, a whole number from 2 to 10 (lowest is always 1, default 5). Judging: wording only (name and description). Completed: read-only. Starting judging needs at least one criterion; the RIXON 26 rubric is no longer required.
7. **Teams.** Setup and Judging: add, edit, activate, deactivate and delete. Delete is refused for a team with any submitted ballot; the organizer deactivates it instead. Deactivating the team on stage clears the stage. Pitch numbers stay unique per event. CSV import replaces the roster and stays Setup-only. Completed: read-only.
8. **Judges.** Add and remove stay Setup-only. Pause access, rename and password reset keep working while judging.
9. **Past events** show Results, Teams, Judges and Criteria read-only behind a banner.
10. **Retire `COMPETITION_SLUG`.** The server no longer picks the event from the environment. The migration makes today's newest real event current, so the live RIXON 26 stays as it is.
11. **Scale.** A judge's maximum is the sum of the active criteria's highest scores; the scorecard shows the five r2 labels only for a 1–5 criterion and plain numbers otherwise.

## Explicit non-scope

- The data model for these rules → spec 60.
- The API and screens → specs 63–78.

## Steps

1. Keep this file as the reference; later specs cite rule numbers.

## Done when

- [x] The eleven rules above are recorded and match `docs/planning/multi-event/intake.md` and `design/r3/v3`. [static]
- [x] The user approved `design/r3/v3` on 2026-12-04 (recorded in `design/r3/README.md`). [static]

## Log

- **2026-12-04** — Recorded from the intake answers and the approved `design/r3/v3`. Rules 5 and the "make current" limits in rule 2 are defaults the user was not asked about; they are listed in README Open questions.
