# Judging simplification progress

| # | Spec | Status | Depends on | Model | Issue |
| --- | --- | --- | --- | --- | --- |
| 26 | [Operating rules](26-operating-rules.md) | Done | — | Heavy | — |
| 27 | [HTTP API transport](27-http-api.md) | Done | Spec 26 | Heavy | — |
| 28 | [HTTP query refresh](28-http-refresh.md) | Done | Spec 27 | Standard | — |
| 29 | [Credential-only sign-in](29-credential-sign-in.md) | Done | Spec 27 | Heavy | — |
| 30 | [Organizer roster changes](30-organizer-rosters.md) | Done | Spec 29 | Heavy | — |
| 31 | [Final submitted evaluations](31-final-ballots.md) | Done | Spec 26 | Heavy | — |
| 32 | [Structured team members and profiles](32-team-members.md) | Done | Spec 30 | Heavy | — |
| 33 | [Browser suite](33-e2e-suite.md) | Done | Spec 28, Spec 31, Spec 32 | Heavy | — |
| 34 | [Verification pass](34-verification-pass.md) | Done | 26-33 | Heavy | — |

## Log

- **2026-12-02** — Added the judging simplification revision.
- **2026-12-02** — Recorded account access independence, final-only submission, structured team profiles and empty runtime provisioning in the operating rules.
- **2026-12-02** — Replaced judge email sign-in with generated IDs and kept organizer email sign-in.
- **2026-12-02** — Completed specs 27–34. The clean release passed 60 Vitest checks and nine Chromium flows. The named judge accounts and the compiled HTTP app were verified against the clean local event.
