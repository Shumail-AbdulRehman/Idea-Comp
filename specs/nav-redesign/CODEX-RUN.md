# Codex run brief: implement specs/nav-redesign (81–86)

You are the lead. Implement specs 82–86 in order and finish with spec 86 passing. Work without stopping to ask; if truly blocked, mark the spec `Blocked` with the reason and stop.

## Read first

`AGENTS.md`, then `specs/nav-redesign/AGENT-GUIDE.md`, `README.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `INVENTORY.md`, `PROGRESS.md`, and spec 81 (the approved layout). The user's priority is **good UI/UX**: treat the UX bar in specs 83 and 84 as required, use the `impeccable` critique, and look at real screenshots before calling anything done.

## Waves

| Wave | Specs | Effort |
| --- | --- | --- |
| W1 | 82 | high |
| W2 | 83, 84 in parallel (two sub-agents) | high |
| W3 | 85 | high |
| W4 | 86 | high |

## Model and effort (user's rule)

Only **gpt-6.2-sol**, for you and every sub-agent. Effort **medium or high** only (use high for all of these specs). Set model and effort explicitly on each sub-agent.

## Databases and browser

Disposable PostgreSQL at `127.0.0.1:55433`, user `pitchrank`, no password: `pitchrank_test` (`PITCHRANK_TEST_DATABASE_URL`), `pitchrank_e2e` (`PITCHRANK_E2E_DATABASE_URL`), `pitchrank_dev` (running the app for screenshots). Use the installed Chrome: `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome`. Never connect to any other database and never touch the live server.

## After each spec

Run its own tests; at the end of each wave run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Update the spec's Status, `Done when` boxes, Log, and its PROGRESS.md row (only you edit PROGRESS.md). **Do not use git** — the operator commits between waves. Add a line to the PROGRESS.md Log when a wave passes.

## Safety

Never edit `.env*` secrets, `design/`, other spec sets, or migrations. No new npm packages. Do not change product rules or API behaviour; this set is web UI only.

## When finished

Write `docs/planning/nav-redesign/codex-run-report.md`: spec statuses, test counts, the UX findings fixed and left, screenshot folders.

## Resuming (2026-12-05)

Spec 82 was implemented and then marked Blocked only because six page tests owned by specs 83 and 84 still expect the old navigation. The operator changed spec 82's whole-suite criterion: W1 passes when 82's own tests, typecheck, lint and build pass and the only whole-suite failures are in files owned by 83/84. Mark 82 Done, then run W2 (83 and 84 update their own tests), and apply the whole-suite gate at the end of W2. Continue through W4.

## Keep the computer responsive (user's rule, 2026-12-05)

The user's PC hung under load. Run one thing at a time: no sub-agents, at most one browser open, and close it when done. Unit tests: `npm test -- --maxWorkers=2`. Browser suite: `npm run test:e2e -- --workers=1`. Do not run builds, unit tests and the browser suite at the same time.
