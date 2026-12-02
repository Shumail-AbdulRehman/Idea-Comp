# UI redesign — Results Board

Specs 42–58 implement the approved design in [`design/r2/v3`](../../design/r2/README.md) (approved 2026-12-02). Read the [agent guide](AGENT-GUIDE.md), [architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md), [inventory](INVENTORY.md) and [tracker](PROGRESS.md).

| # | Spec | Wave |
| --- | --- | --- |
| 42 | [Redesign decisions](42-redesign-decisions.md) | 0 |
| 43 | [Design tokens and fonts](43-design-tokens.md) | 1 |
| 45 | [Unsent scores on this device](45-unsent-scores.md) | 1 |
| 46 | [Results contract and endpoint](46-results-api.md) | 1 |
| 44 | [UI primitives](44-ui-primitives.md) | 2 |
| 47 | [Top-bar shells](47-app-shells.md) | 3 |
| 48 | [Sign-in screen](48-sign-in.md) | 3 |
| 49 | [Judge desk](49-judge-desk.md) | 3 |
| 50 | [Scorecard](50-scorecard.md) | 3 |
| 52 | [Teams list and the Scored filter](52-teams-list.md) | 3 |
| 53 | [Team brief](53-team-brief.md) | 3 |
| 54 | [Organizer control room](54-control-room.md) | 3 |
| 55 | [Organizer Teams and Judges screens](55-organizer-rosters.md) | 3 |
| 56 | [Organizer Results screen](56-results-screen.md) | 3 |
| 51 | [Leaderboard](51-leaderboard.md) | 4 |
| 57 | [Redesign browser suite](57-e2e-suite.md) | 5 |
| 58 | [Verification pass](58-verification-pass.md) | 6 |

## Execution order

- W0: 42 (done: decisions)
- W1: 43, 45, 46
- W2: 44
- W3: 47, 48, 49, 50, 52, 53, 54, 55, 56
- W4: 51
- W5: 57
- W6: 58

## Decisions

- No time is shown for any team on stage. The user removed the pitch clock on 2026-12-02.
- Implementing the approved design includes three behaviour changes: the organizer Results screen, unsent picks kept on the device, and "My evaluations" becoming a filter on Teams. See spec 42.

## Known gaps

The local `ui-redesign` branch has no configured remote or issue tracker. The redesign specs record local test results and wave commits in [PROGRESS.md](PROGRESS.md).

Spec 57 updates existing browser assertions and the shared sign-in fixture to use the redesigned interface. The fixture already has callers in all three browser spec files.

## Source material

- [Approved design](../../design/r2/v3/index.html) and [design notes](../../design/r2/README.md)
- [Brief and intake](../../docs/planning/ui-redesign/brief.md)
- [Validator output](../../docs/planning/ui-redesign/validator.md)
