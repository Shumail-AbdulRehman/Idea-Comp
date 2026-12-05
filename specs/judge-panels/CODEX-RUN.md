# Codex run brief: implement specs/judge-panels (88–98)

You are the lead. Implement specs 89–98 in wave order and finish with spec 98 passing. Work without stopping to ask; if truly blocked, mark the spec `Blocked` with the reason and continue with specs that don't depend on it.

## Read first

`AGENTS.md`, then `specs/judge-panels/AGENT-GUIDE.md`, `README.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `INVENTORY.md`, `PROGRESS.md`, and spec 88 (the rules). **Keep the current look** — the user rejected a new visual style; change placement, grouping and copy only. Ignore `output/judge-panels/rejected-r4/`.

## Waves

| Wave | Specs |
| --- | --- |
| W1 | 89, 90, 92 |
| W2 | 91, 96 |
| W3 | 93, 94, 95 |
| W4 | 97 |
| W5 | 98 |

## Model, effort, machine (user's rules)

- Only **gpt-6.2-sol**, effort **high** for Heavy specs and you, **medium** for Standard specs. Never other models or efforts.
- The user's PC hung before: work **one spec at a time, no sub-agents**, at most one browser open. Unit tests: `npm test -- --maxWorkers=2`. Never run build, unit tests and the browser suite at the same time.

## Databases and browser

Disposable PostgreSQL at `127.0.0.1:55433`, user `pitchrank`, no password: `pitchrank_test` (`PITCHRANK_TEST_DATABASE_URL`), `pitchrank_e2e` (`PITCHRANK_E2E_DATABASE_URL`), `pitchrank_dev` (running the app for screenshots), and you may create `pitchrank_rehearsal` for spec 98. Browser: `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome`. Never connect to any other database or the live server.

## After each spec

Run its tests; at the end of each wave run `npm test -- --maxWorkers=2`, `npm run typecheck`, `npm run lint`, `npm run build`. Update the spec's Status, `Done when` boxes and Log, and its PROGRESS.md row (only you edit PROGRESS.md). Add a PROGRESS Log line when a wave passes. **Do not use git** — the operator commits between waves.

## Safety

Never edit `.env*`, `design/`, other spec sets, or existing migrations (spec 89 adds a new one). No new npm packages. Don't change product rules beyond spec 88.

## When finished

Write `docs/planning/judge-panels/codex-run-report.md`: spec statuses, test counts, UX findings fixed and left, screenshot folders.
