# Architecture — UI redesign

This set changes the presentation layer and adds one organizer read endpoint. The base architecture is in [../ARCHITECTURE.md](../ARCHITECTURE.md).

## Where things live

- `apps/web/src/shared/styles/tokens.css`: every token in DESIGN-SYSTEM.md (spec 43). `globals.css` holds the font faces and base element styles (spec 43).
- `apps/web/src/shared/ui/`: primitives (spec 44) and the judge shell (spec 47). Each component imports its own stylesheet, so `main.tsx` is never edited.
- `apps/web/src/features/<feature>/`: one folder per screen. Routes are discovered from `features/*/route.tsx`, so a new screen adds a folder and edits no router file.
- `apps/api/src/features/<feature>/routes.ts`: API features are discovered from the folder (`apps/api/src/app/features.ts`). The results endpoint is a new `results` feature.
- `packages/contracts/src/<name>.ts`: exported automatically through the `./*` subpath.

## Screens to features

| Screen in `design/r2/v3` | Route | Feature folder | Spec |
| --- | --- | --- | --- |
| Sign in | `/sign-in` | `session` | 48 |
| Judge desk | `/judge` | `dashboard`, `dashboard-live` | 49 |
| Scorecard | `/judge/evaluate/:teamId` | `evaluation` | 50 |
| Leaderboard | `/judge/leaderboard` | `leaderboard` | 51 |
| Teams | `/judge/teams` (`/judge/evaluations` redirects to the Scored filter) | `teams` | 52 |
| Team brief | `/judge/teams/:teamId` | `team-profile`, `teams/profile.tsx` | 53 |
| Control room | `/organizer` | `presentation` | 54 |
| Org teams, Judges | `/organizer/teams`, `/organizer/judges` | `organizer-setup` | 55 |
| Results | `/organizer/results` | `results` (new) | 56 |

## Invariants

1. Scores never reach the server before the judge confirms. Unsent picks live only in this browser's storage (spec 45) and are removed after a successful submit.
2. The organizer sees per-judge scores only when the event status is `COMPLETED` (spec 46). Judges keep the existing visibility rule from `packages/contracts/src/ranking.ts`.
3. No time is shown for any team on stage.
4. Data refresh keeps the existing 4-second polling in `apps/web/src/shared/http/refresh.ts`.
5. Hot files are split ahead of time: only spec 47 edits the shells, and only spec 43 edits `tokens.css` and `globals.css`.
