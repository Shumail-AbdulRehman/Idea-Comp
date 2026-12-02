# Codex run brief: implement specs/ui-redesign (42–58)

You are the lead for this run. Implement every spec in `specs/ui-redesign/` in dependency order and finish with spec 58 passing. Work without stopping to ask. If something is truly blocked, mark that spec `Blocked` with the reason in its Log, finish every spec that does not depend on it, then stop.

## Read first

1. `AGENTS.md`
2. `specs/ui-redesign/AGENT-GUIDE.md`, then `README.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `INVENTORY.md` and `PROGRESS.md` in that folder
3. The approved design: `design/r2/v3/index.html`. Serve it with `python3 -m http.server 8766 --bind 127.0.0.1` from `design/r2`. The yellow strip switches screens and states.

Spec 42 is already Done and holds the decisions. **There is no pitch clock or on-stage timer anywhere.** The prototype still has clock CSS and a `tick` script: never build them.

## Run the waves in parallel

Ownership (`**Owns:**`) never overlaps inside a wave, so the specs in one wave can be built at the same time. Use your sub-agents (up to 4 at once): give each sub-agent exactly one spec. Tell it to read `specs/ui-redesign/AGENT-GUIDE.md` and its spec file, and to edit only the files in that spec's `Owns`. As each sub-agent finishes, start the next spec in the wave.

| Wave | Specs | Notes |
| --- | --- | --- |
| W1 | 43, 45, 46 | 3 at once |
| W2 | 44 | alone; every screen needs it |
| W3 | 47, 48, 49, 50, 52, 53, 54, 55, 56 | 9 specs, 4 at a time. Start 49 and 50 first, because 51 waits on 49 |
| W4 | 51 | starts as soon as 49 is Done; it may overlap the end of W3 |
| W5 | 57 | the browser suite, after all of 47–56 |
| W6 | 58 | the verification pass, last |

## Model and effort (user's rule, overrides the spec headers)

- Use only **gpt-6.2-sol**, for you and for every sub-agent. Ignore the other model ids in each spec's `**Model:**` line.
- Reasoning effort is **medium** or **high** only, never xhigh, low or minimal.
  - **High**: you, the lead, and the Heavy specs (46, 49, 50, 54, 57, 58).
  - **Medium**: the Standard specs (43, 44, 45, 47, 48, 51, 52, 53, 55, 56).
- When you start a sub-agent, set its model and effort explicitly. If sub-agents cannot take an effort setting, run the spec at high.

## Resuming

A previous run was stopped before it changed any code. Check `git status` and PROGRESS.md, then continue from there. Do not revert anything another run committed.

## After each spec

- The sub-agent runs its own `npm test -- <its test files>`.
- Run the whole suite, typecheck, lint and build (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`) **once at the end of each wave**, not inside each parallel sub-agent. Other specs are still changing files while a wave runs, so a mid-wave whole-suite failure may not be the sub-agent's fault.
- If the wave gate fails, fix the cause inside the spec that owns the file, then run the gate again.
- Update the spec's Status, its `Done when` boxes and a dated Log entry with the test counts. Then update its row in `specs/ui-redesign/PROGRESS.md`. Only you, the lead, edit PROGRESS.md, to avoid conflicts.
- Commit after each wave passes its gate, on the current branch `ui-redesign`. Use a message like `ui-redesign W3: specs 47-56`. If the sandbox blocks git, note it in the PROGRESS.md Log and continue; do not work around it.

## Safety rules (do not break the project)

- Stay on the `ui-redesign` branch. Never switch to `main`, merge, rebase, push, or rewrite history. Never run `git reset --hard`, `git clean`, `git checkout -- .`, or delete files that no spec owns.
- Never edit `.env`, `.env.local-setup` or any secret. Never print secret values.
- The local database holds the imported RIXON 26 teams. Never drop, reset, migrate-reset or reseed the main database. The browser suite (spec 57) uses the separate disposable test database described in `README.md` and `e2e/fixtures.ts`.
- Do not change product rules: 3 judges, 10 criteria scored 1–5, final submission, the roster locks at start, and ranking only when all 3 ballots are in. Do not add a timer.
- Do not edit the design folders (`design/`) or other spec sets (`specs/*.md` outside `ui-redesign`, `specs/judging-simplification`, `specs/registration-workbook`).
- Do not install new npm packages unless a spec says so. If one seems necessary, write why in the Log and pick the smallest option.
- Never paste prototype HTML, CSS or JS into the app. Rebuild each screen with the app's React components and the tokens in DESIGN-SYSTEM.md.

## Visual QA (required, from AGENTS.md)

For each screen spec and in spec 58, run the app and capture Playwright screenshots at 1440×900, 1024×768 and 390×844. Compare them with the same screen in `design/r2/v3`. Fix spacing, type, hierarchy and responsive problems, and check that no page scrolls sideways. Save screenshots under `output/ui-redesign/` (git-ignored).

## When finished

Write a summary to `docs/planning/ui-redesign/codex-run-report.md` covering:
- each spec's status;
- test counts for the unit and browser suites;
- what did not match the design;
- anything Blocked;
- the commits made.
