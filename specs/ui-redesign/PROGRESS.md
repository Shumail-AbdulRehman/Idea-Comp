# UI redesign progress

| # | Spec | Status | Depends on | Model | Issue |
| --- | --- | --- | --- | --- | --- |
| 42 | [Redesign decisions](42-redesign-decisions.md) | Done | — | Light | — |
| 43 | [Design tokens and fonts](43-design-tokens.md) | Done | Spec 42 | Standard | — |
| 44 | [UI primitives](44-ui-primitives.md) | Done | Spec 43 | Standard | — |
| 45 | [Unsent scores on this device](45-unsent-scores.md) | Done | Spec 42 | Standard | — |
| 46 | [Results contract and endpoint](46-results-api.md) | Done | Spec 42 | Heavy | — |
| 47 | [Top-bar shells](47-app-shells.md) | Done | Spec 44 | Standard | — |
| 48 | [Sign-in screen](48-sign-in.md) | Done | Spec 44 | Standard | — |
| 49 | [Judge desk](49-judge-desk.md) | Done | Spec 44 | Heavy | — |
| 50 | [Scorecard](50-scorecard.md) | Done | Spec 44, Spec 45 | Heavy | — |
| 51 | [Leaderboard](51-leaderboard.md) | Done | Spec 49 | Standard | — |
| 52 | [Teams list and the Scored filter](52-teams-list.md) | Done | Spec 44 | Standard | — |
| 53 | [Team brief](53-team-brief.md) | Done | Spec 44 | Standard | — |
| 54 | [Organizer control room](54-control-room.md) | Done | Spec 44 | Heavy | — |
| 55 | [Organizer Teams and Judges screens](55-organizer-rosters.md) | Done | Spec 44 | Standard | — |
| 56 | [Organizer Results screen](56-results-screen.md) | Done | Spec 44, Spec 46 | Standard | — |
| 57 | [Redesign browser suite](57-e2e-suite.md) | Done | Spec 47, Spec 48, Spec 49, Spec 50, Spec 51, Spec 52, Spec 53, Spec 54, Spec 55, Spec 56 | Heavy | — |
| 58 | [Verification pass](58-verification-pass.md) | Done | 42-57 | Heavy | — |

## Log

- **2026-12-02** — Planned from the approved `design/r2/v3`. The pitch clock was removed at the user's request.
- **2026-12-02** — W1 passed (specs 43, 45, 46). Unit suite: 86 passed, 6 optional PostgreSQL tests skipped, 0 failures. Typecheck, lint and build passed.
- **2026-12-02** — W2 passed (specs 44). 110 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
- **2026-12-02** — The sandbox failed before running the W2 Git commit command (`bwrap: setting up uid map: Permission denied`). W2 remains verified in the working tree. Continued as directed by CODEX-RUN.md.
- **2026-12-02** — A subsequent standard sandboxed Git command committed W2 as `8a882ab`.
- **2026-12-02** — W3 passed (specs 47, 48, 49, 50, 52, 53, 54, 55, 56). 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
- **2026-12-02** — W4 passed (specs 51). 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
- **2026-12-02** — W5 passed (specs 57). 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
- **2026-12-02** — W6 passed (spec 58). The clean-install run passed all 151 unit tests and all 22 Chromium browser tests. Typecheck, lint and build passed. All captured states passed page-width checks at the three required sizes. W6 is ready for the operator.
