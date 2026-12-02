# Judging simplification

Specs 26–34 extend the [initial release](../README.md). See the [tracker](PROGRESS.md), [architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md) and [agent guide](AGENT-GUIDE.md).

| # | Spec | Wave |
| --- | --- | --- |
| 26 | [Operating rules](26-operating-rules.md) | 0 |
| 27 | [HTTP API transport](27-http-api.md) | 1 |
| 28 | [HTTP query refresh](28-http-refresh.md) | 2 |
| 29 | [Credential-only sign-in](29-credential-sign-in.md) | 2 |
| 30 | [Organizer roster changes](30-organizer-rosters.md) | 3 |
| 31 | [Final submitted evaluations](31-final-ballots.md) | 1 |
| 32 | [Structured team members and profiles](32-team-members.md) | 4 |
| 33 | [Browser suite](33-e2e-suite.md) | 5 |
| 34 | [Verification pass](34-verification-pass.md) | 6 |

## Execution order

- W0: 26
- W1: 27, 31
- W2: 28, 29
- W3: 30
- W4: 32
- W5: 33
- W6: 34

## Known gaps

The local workspace has no Git metadata or configured GitHub repository. The validator reports missing issue references for completed local work. The tracker and dated spec logs hold the evidence.

## Source material

- [Decision record and intake](../../docs/planning/judging-simplification/intake.md)
- [Dependencies and work split](../../docs/planning/judging-simplification/dag.md)
- [Latest validation](../../docs/planning/judging-simplification/validator.txt)
- [Run the app](../../README.md)
