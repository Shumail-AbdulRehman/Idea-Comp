# Codex run brief: implement specs/multi-event (59–80)

You are the lead for this run. Implement every spec in `specs/multi-event/` in dependency order and finish with spec 80 passing. Work without stopping to ask. If something is truly blocked, mark that spec `Blocked` with the reason in its Log, finish every spec that does not depend on it, then stop.

## Read first

1. `AGENTS.md`
2. `specs/multi-event/AGENT-GUIDE.md`, then `README.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `INVENTORY.md` and `PROGRESS.md` in that folder
3. Spec 59 (Done): the eleven product rules
4. The approved design: `design/r3/v3/index.html`. Serve it with `python3 -m http.server 8767 --bind 127.0.0.1` from `design/r3`. The yellow strip switches screens and states.

## Run the waves in parallel

Ownership (`**Owns:**`) never overlaps inside a wave, so the specs in one wave can be built at the same time. Use your sub-agents (up to 4 at once): give each sub-agent exactly one spec. Tell it to read `specs/multi-event/AGENT-GUIDE.md` and its spec file, and to edit only the files in that spec's `Owns`. As each sub-agent finishes, start the next spec in the wave.

| Wave | Specs | Notes |
| --- | --- | --- |
| W1 | 60, 61, 62, 70 | 4 at once |
| W2 | 63, 71, 77 | 3 at once |
| W3 | 64, 65, 66, 67, 68, 72, 73, 74, 78 | 9 specs, 4 at a time. Start 67 and 68 first: W4 waits on them |
| W4 | 69, 75, 76 | 3 at once |
| W5 | 79 | the browser suite, alone |
| W6 | 80 | the verification pass, last |

## Model and effort (user's rule, overrides the spec headers)

- Use only **gpt-6.2-sol**, for you and for every sub-agent. Ignore the other model ids in each spec's `**Model:**` line.
- Reasoning effort is **medium** or **high** only. Never xhigh, low or minimal.
  - **High**: you, the lead, and the Heavy specs (60, 62, 63, 64, 65, 67, 70, 71, 75, 79, 80).
  - **Medium**: the Standard specs (61, 66, 68, 69, 72, 73, 74, 76, 77, 78).
- When you start a sub-agent, set its model and effort explicitly. If sub-agents cannot take an effort setting, run the spec at high.

## Databases (local, disposable)

A separate local PostgreSQL 17 runs at `127.0.0.1:55433`, user `pitchrank`, no password. It holds only throwaway databases:

- Unit tests: `PITCHRANK_TEST_DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_test`
- Browser suite (spec 79, 80): `PITCHRANK_E2E_DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_e2e`
- Running the app for visual checks: `DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_dev` with a throwaway `SESSION_SECRET` (`openssl rand -hex 32`) and organizer variables you choose. You may migrate, reset and seed these three databases freely.
- Spec 80's migration rehearsal: the old local `rixon26_live` copy no longer exists. Instead, create `pitchrank_rehearsal` on the same server, apply the four pre-existing migrations, insert a small completed event (3 judges, a few teams, all ballots submitted) with SQL, record its ranking, then run the new migration and compare. Log it.

Never connect to any other database server, and never touch the live server.

## After each spec

- The sub-agent runs its own `npm test -- <its test files>`.
- Run the whole suite, typecheck, lint and build (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`) **once at the end of each wave**, with `PITCHRANK_TEST_DATABASE_URL` set. Other specs are still changing files while a wave runs, so a mid-wave failure may not be the sub-agent's fault.
- If the wave gate fails, fix the cause inside the spec that owns the file, then run the gate again.
- Update the spec's Status, its `Done when` boxes and a dated Log entry with the test counts. Then update its row in `specs/multi-event/PROGRESS.md`. Only you, the lead, edit PROGRESS.md.
- **Do not use git.** The sandbox keeps `.git` read-only, and the operator commits between waves. Add a line to the PROGRESS.md Log when a wave passes its gate ("W3 passed: N unit tests, …").

## Safety rules (do not break the project)

- Never edit `.env`, `.env.local-setup` or any secret. Never print secret values.
- Do not edit `design/`, other spec sets (`specs/*.md` at the top level, `specs/judging-simplification`, `specs/registration-workbook`, `specs/ui-redesign`), or existing migrations.
- Do not install new npm packages unless a spec says so. If one seems necessary, write why in the Log and pick the smallest option.
- Never paste prototype HTML, CSS or JS into the app. Rebuild each screen with the app's React components and the tokens in DESIGN-SYSTEM.md.
- Product rules are spec 59's. Do not add features the specs do not ask for (no pitch timer, no event rename/delete, no variable panel size).

## Visual QA (required, from AGENTS.md)

For each screen spec (70, 72–78) and in spec 80, run the app and capture Playwright screenshots at 1440×900, 1024×768 and 390×844. Compare them with the same screen in `design/r3/v3`. Fix spacing, type, hierarchy and responsive problems, and check that no page scrolls sideways. Save screenshots under `output/multi-event/` (git-ignored).

## When finished

Write a summary to `docs/planning/multi-event/codex-run-report.md` covering each spec's status, test counts for the unit and browser suites, what did not match the design, anything Blocked, and the waves completed.

## Resuming

The run was paused by the user on 2026-12-04 at 23:35 during W3. W1 and W2 are committed (`4b0e09e`, `a599326`). W3 specs (64, 65, 66, 67, 68, 72, 73, 74, 78) have partial, uncommitted edits in the working tree. Check `git status` and each W3 spec's Status and Log, keep the partial work that is sound, and finish W3 before starting W4. Do not revert committed work.
