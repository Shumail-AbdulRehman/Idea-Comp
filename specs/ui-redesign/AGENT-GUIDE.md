# Agent guide — UI redesign

Read the [PitchRank agent guide](../AGENT-GUIDE.md) first. Everything there still applies. On top of it:

1. Read the order: this file, then [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md), [INVENTORY.md](INVENTORY.md), then your one spec.
2. Do one spec per session. Edit only the files in your spec's `Owns`. If you need to change another file, stop and write why in your spec's Log.
3. Open the approved design before you build: `design/r2/v3/index.html`, served with `python3 -m http.server` from `design/r2`. The yellow review strip switches screens and states. Rebuild each screen in the app's React components. Never paste prototype HTML, CSS or scripts.
4. The prototype still contains pitch-clock styles and a `tick` script. Do not build them: the user removed the clock (spec 42).
5. Name only tokens listed in DESIGN-SYSTEM.md. Never write a raw colour value in app code.
6. Keep product rules unchanged: 3 judges, 10 criteria scored 1–5, submission is final, the roster locks when judging starts, and a team is ranked only when all three ballots are in.
7. Unit commands: `npm test -- <file>`, the whole suite with `npm test`, then `npm run typecheck`, `npm run lint` and `npm run build`. Do not run the browser suite outside spec 57.
8. Write what you created to `specs/ui-redesign/inventory/NN-<slug>.md`. Do not edit INVENTORY.md.
9. Visual check: run the app (see `../../README.md`) and compare your screen with the prototype at 1440 × 900, 1024 × 768 and 390 × 844. Note anything you could not match in the Log.
10. Before you finish, set `Status`, tick the `Done when` boxes you proved, and add a dated Log entry with the test counts. Update your row in PROGRESS.md.
