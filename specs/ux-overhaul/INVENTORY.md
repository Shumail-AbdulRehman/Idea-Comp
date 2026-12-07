# Inventory — UX overhaul (r5)

Everything in [`../judge-panels/INVENTORY.md`](../judge-panels/INVENTORY.md), [`../nav-redesign/INVENTORY.md`](../nav-redesign/INVENTORY.md) and [`../multi-event/INVENTORY.md`](../multi-event/INVENTORY.md) still applies. Checked against the tree on 2026-12-07. Specs record what they add in [inventory/](inventory/); spec 21 folds them in here.

## Shared UI (`apps/web/src/shared/ui/`)

| Piece | File | Notes |
| --- | --- | --- |
| `Button` (variants, sizes, `asChild`) | `button.tsx` | Add variants here (spec 01 owns `ui.css` styling only) |
| `Badge` (tones, `dot`) | `badge.tsx` | Tones match DESIGN-SYSTEM badges |
| `Panel` (heading, action, padded) | `panel.tsx` | The white bordered block |
| `Segmented` | `segmented.tsx` | Filters (All / Active / Inactive, To score / Scored / All) |
| `PageHead` (title, help, action) | `page-head.tsx` | Every page head |
| `Toast` | `toast.tsx` | Restyled by spec 03 |
| `WorkspaceShell`, `AccountMenu`, `Shell` | `shell.tsx` | Rebuilt by spec 04 |
| `LoadingPage`, `LoadingLayout` | `loading.tsx` | Replaced by per-page skeletons in spec 05 |
| `cn` | `utils.ts` | Class names |

## Data and hooks

| Piece | File |
| --- | --- |
| `request`, `jsonRequest`, `ApiError` | `apps/web/src/shared/http/client.ts` |
| `eventRefresh` (4 s, focus, reconnect) | `apps/web/src/shared/http/refresh.ts` |
| `useEvents`, `useOrganizerEvent`, `useCreateEvent`, `useMakeCurrent`, `eventPaths`, keys | `apps/web/src/features/organizer-event/event-api.ts` |
| `OrganizerFrame`, `OrganizerShell`, `MakeCurrentDialog` | `apps/web/src/features/presentation/organizer-frame.tsx` |
| `JudgeFrame`, `ReadingState`, `eventLabels` | `apps/web/src/features/session/judge-frame.tsx` |
| `dashboardQuery` | `apps/web/src/features/dashboard-live/dashboard-query.ts` |
| Run of show (judge) | `apps/web/src/features/dashboard/run-of-show.tsx` (moved to shared by spec 06) |
| Unsent scores on this device | `apps/web/src/features/evaluation/unsent-scores.ts` |
| Results CSV | `apps/web/src/features/results/results-csv.ts` |
| Team registration and member fields | `apps/web/src/features/organizer-setup/team-registration-fields.tsx`, `team-members.tsx` |

## Contracts (`packages/contracts/src/`)

`eventSummarySchema` (counts incl. `submittedBallots`, `requiredBallots`, `winnerTeamName`) in `events.ts`; `presentationSchema`, `presenterCommand`, `lifecycleCommand` in `lifecycle.ts`; `setupSchema`, `judgeChanges` (rename, password ≥12 chars, active, regenerate ID) in `configuration.ts`; `resultsSchema` in `results.ts`; `rankResults`, `rankStandings`, `MAX_PANEL_SIZE` in `ranking.ts`.

## API endpoints the screens use (all exist)

Events list/summary/create/make current (`/organizer/events`); setup read, teams CRUD, CSV preview/import, judges add/patch/delete (`/organizer/setup/:eventId`); criteria CRUD and order; presentation read, presenter, lifecycle start/close/reopen (`/organizer/presentation`); results (`/organizer/results/:eventId`, widened by spec 02); judge dashboard, teams, team brief, ballots, standings.
