# Agent guide — many events

Read the [PitchRank agent guide](../AGENT-GUIDE.md) and the [UI redesign guide](../ui-redesign/AGENT-GUIDE.md) first. Everything there still applies, except the product rules this set changes (rule 6 below). On top of them:

1. Read in this order: this file, [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md), [INVENTORY.md](INVENTORY.md), [spec 59](59-multi-event-decisions.md), then your one spec.
2. Do one spec per session. Edit only the files in your spec's `Owns`. If you must change another file, stop, write why in your spec's Log and set the spec to `Blocked`.
3. Open the approved design before building a screen: `design/r3/v3/index.html`, served with `python3 -m http.server` from `design/r3`. Its yellow strip switches screens. Rebuild screens in the app's React components; never paste prototype HTML, CSS or scripts.
4. Name only tokens listed in DESIGN-SYSTEM.md. Never write a raw colour value in app code.
5. Never touch the live server or the live database. Never reset or migrate the main local database (`rixon26_live`); PostgreSQL tests use `PITCHRANK_TEST_DATABASE_URL`, a disposable database.
6. Product rules after this set (spec 59 is the source):
   - Many events; exactly one is current at a time. Judges only ever see the current event.
   - Each event has its own teams, its own three judges (fresh accounts) and its own criteria.
   - Criteria: anything goes in Setup; only wording once judging starts; nothing after completion. Each criterion scores 1 to its highest score (2–10).
   - Teams: add, edit, activate and deactivate in Setup and while judging. Delete only when no judge has submitted for the team. Nothing changes after completion.
   - Submission is still final; a team is still ranked only when all three ballots are in.
7. Unit commands: `npm test -- <file>`, then the whole suite with `npm test`, then `npm run typecheck`, `npm run lint` and `npm run build`. Do not run the browser suite outside spec 79.
8. Write what you created to `specs/multi-event/inventory/NN-<slug>.md`. Do not edit INVENTORY.md.
9. Visual check for screen specs: run the app (see `../../README.md`) against a disposable database and compare your screen with the prototype at 1440 × 900, 1024 × 768 and 390 × 844. Note anything you could not match in the Log.
10. Before you finish, set `Status`, tick the `Done when` boxes you proved, and add a dated Log entry with the test counts. Update your row in PROGRESS.md.
11. Git: one spec, one branch, one PR when a remote and tracker are configured; never merge your own PR. Under the Codex runner the sandbox keeps `.git` read-only — leave committing to the operator (see `../ui-redesign/CODEX-RUN.md` for the pattern).
