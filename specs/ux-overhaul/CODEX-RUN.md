# Codex run brief: implement specs/ux-overhaul (00–21)

You are the lead. Implement specs 01–21 in wave order and finish with spec 21 passing. Work without stopping to ask; if truly blocked, mark the spec `Blocked` with the reason and continue with specs that don't depend on it.

## Read first

`AGENTS.md`, then `specs/ux-overhaul/AGENT-GUIDE.md`, `README.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `INVENTORY.md`, `PROGRESS.md`, and spec 00 (the decisions). Open `design/r5/v3/index.html` (from disk) and `design/r5/gallery.html` before every screen spec. **Keep the shipped palette and fonts**; build the approved structure, not a new look. Never use `output/judge-panels/rejected-r4/`.

## Waves

| Wave | Specs |
| --- | --- |
| W1 | 01, 02 |
| W2 | 03, 05, 06, 07 |
| W3 | 04 |
| W4 | 08 |
| W5 | 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19 |
| W6 | 20 |
| W7 | 21 |

## Model, effort, machine (user's rules)

- Only **gpt-6.2-sol**, effort **high** for Heavy specs and for you, **medium** for Standard specs.
- The user's PC hung before: work **one spec at a time, no sub-agents**, at most one browser open. Unit tests: `npm test -- --maxWorkers=2`. Never run build, unit tests and the browser suite at the same time.

## Databases and browser

Disposable PostgreSQL at `127.0.0.1:55433`, user `pitchrank`, no password: `pitchrank_test` (`PITCHRANK_TEST_DATABASE_URL`), `pitchrank_e2e` (`PITCHRANK_E2E_DATABASE_URL`), `pitchrank_dev` (running the app for screenshots). Browser: `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome`. Never connect to any other database or the live server.

## After each spec

Run its tests; at the end of each wave run `npm test -- --maxWorkers=2`, `npm run typecheck`, `npm run lint`, `npm run build`. Update the spec's Status, `Done when` boxes and Log, and its PROGRESS.md row (only you edit PROGRESS.md). Add a PROGRESS Log line when a wave passes. Screen specs save screenshots to `output/ux-overhaul/<spec>/` and log a findings table. **Do not use git** — the operator commits between waves.

## Safety

Never edit `.env*`, `design/`, other spec sets, or migrations (this set has none). No new npm packages. Don't change product rules beyond spec 00. The API change is only spec 02 (results while judging).

## When finished

Write `docs/planning/ux-overhaul/codex-run-report.md`: spec statuses, test counts, UX findings fixed and left, screenshot folders.
