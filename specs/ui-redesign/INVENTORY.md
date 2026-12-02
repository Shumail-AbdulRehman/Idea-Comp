# Inventory — UI redesign

Reusable parts of the Results Board redesign. See the [base inventory](../INVENTORY.md) and the [individual spec records](inventory/) for implementation history.

## Shared interface

| Item | Path | Use |
| --- | --- | --- |
| Design tokens | `apps/web/src/shared/styles/tokens.css` | Approved palette, semantic roles, typography, control sizes, radii, shadow and easing. The verification record lists the legacy aliases still in use. |
| Base styles and token checks | `apps/web/src/shared/styles/globals.css`, `apps/web/src/shared/styles/tokens.test.ts` | Local font faces, 15 px Geist body, tabular figures, keyboard focus and reduced motion. Tests check token coverage and palette values. |
| Fonts | `apps/web/public/fonts/` | Self-hosted Geist variable and Cabinet Grotesk 800, which falls back to Geist. Cabinet Grotesk includes the ITF Free Font License v2.0 in the same folder. |
| Button | `apps/web/src/shared/ui/button.tsx` | Native button props, `asChild`, five documented variants and two sizes. `stage` remains an alias for `live`. |
| Badge | `apps/web/src/shared/ui/badge.tsx` | Native span props and `neutral`, `ok`, `warn`, `live` tones. Existing `good`, `draft` and `stage` values also work. Only the live dot pulses. |
| Panel | `apps/web/src/shared/ui/panel.tsx` | Section props, optional `heading` and `action`, and a `padded` option for edge-to-edge contents. |
| Segmented | `apps/web/src/shared/ui/segmented.tsx` | Controlled `value`, labelled group, options with optional disabled state and an `onChange` callback. Reports selection with `aria-pressed`. |
| Toast | `apps/web/src/shared/ui/toast.tsx` | Receives a `message` or `null` and an optional `onDismiss`. Clear the message on dismissal to allow the same message again. |
| Primitive styles and checks | `apps/web/src/shared/ui/ui.css`, `apps/web/src/shared/ui/primitives.test.tsx` | Token-based variants, legacy names, pressed state and toast lifetime. |
| Workspace shell | `apps/web/src/shared/ui/shell.tsx`, `apps/web/src/shared/ui/shell.css` | `WorkspaceShell` provides role-specific tabs, status, skip link, account and responsive content. `Shell` adds judge identity and judge navigation. |
| Session frames | `apps/web/src/features/session/judge-frame.tsx`, `apps/web/src/features/presentation/organizer-frame.tsx` | `JudgeFrame` and `OrganizerFrame` protect their respective workspaces. `ReadingState` shares read and retry feedback, and `OrganizerShell` wraps the common frame. |
| Class merging and icons | `apps/web/src/shared/ui/utils.ts`, `lucide-react` | `cn` merges class names. Lucide supplies the interface icons. |

## Judge workflow

| Item | Path | Use |
| --- | --- | --- |
| Sign-in screen | `apps/web/src/features/session/sign-in.tsx`, `apps/web/src/features/session/session.css` | Event and credential layout, password visibility, inline credential alert, pending feedback and redirects by role. |
| Judge desk | `apps/web/src/features/dashboard/dashboard.tsx`, `apps/web/src/features/dashboard/run-of-show.tsx` | Live or clear stage, owed ballots, upcoming pitches and locally formatted recent ballot times. Run of show links the ordered roster and brings the current pitch into view on phones. |
| Shared dashboard query | `apps/web/src/features/dashboard-live/dashboard-query.ts`, `apps/web/src/features/dashboard-live/route.tsx` | Judge-scoped dashboard query and refresh policy reused for presenter and ballot context. |
| Scorecard | `apps/web/src/features/evaluation/evaluation.tsx`, `apps/web/src/features/evaluation/route.tsx`, `apps/web/src/features/evaluation/evaluation.css` | Keyboard scoring, criteria map, running total, phone dock, ballot confirmation and read-only receipt with the next owed ballot. |
| Unsent score storage | `apps/web/src/features/evaluation/unsent-scores.ts` | `readUnsentScores`, `saveUnsentScores`, `clearUnsentScores` and `clearAllUnsentScores`. Persists picks and a timestamp by competition, judge and team, validates current criterion IDs, and tolerates unavailable browser storage. |
| Judge Teams | `apps/web/src/features/teams/teams.tsx`, `apps/web/src/features/teams/route.tsx`, `apps/web/src/features/teams/teams.css` | Ordered directory with search, ballot and stage status, and `all`, `scored` and `to-score` query filters. The old evaluations route opens the Scored filter. |
| Team brief | `apps/web/src/features/team-profile/team-profile.tsx`, `apps/web/src/features/teams/profile.tsx` | Team header, hash-linked section index, registration and member roster. Authorized profile routes opt into contact details. `TeamProfileSummary` masks contacts and source notes by default. |
| Leaderboard | `apps/web/src/features/leaderboard/leaderboard.tsx`, `apps/web/src/features/leaderboard/route.tsx`, `apps/web/src/features/leaderboard/leaderboard.css` | Judge-scoped standings, shared-scale rank bars, ties, ballot progress, filters, search and awaiting reasons. Narrow screens disclose judge scores where the viewer can see them. |

## Organizer workflow

| Item | Path | Use |
| --- | --- | --- |
| Control room | `apps/web/src/features/presentation/presentation.tsx`, `apps/web/src/features/presentation/route.tsx`, `apps/web/src/features/presentation/presentation.css` | Current and next pitch, judge progress, ballot matrix and protected presentation commands. Lifecycle dialogs and shared toast report the outcome of actions. |
| Teams and Judges | `apps/web/src/features/organizer-setup/setup.tsx`, `apps/web/src/features/organizer-setup/setup.css` | Searchable team table, roster review and linked profiles, three-seat judge grid, and roster and account dialogs. Copying a masked judge ID uses the full ID and falls back to selectable text if clipboard access fails. |
| Registration fields | `apps/web/src/features/organizer-setup/team-registration-fields.tsx`, `apps/web/src/features/organizer-setup/team-members.tsx` | Shared form labels, hints, lock explanations and inline errors for registration, member and judge inputs. |
| Organizer Results | `apps/web/src/features/results/route.tsx`, `apps/web/src/features/results/results.tsx`, `apps/web/src/features/results/results.css` | Protected waiting state and final podium, ranked table, CSV and event-branded print layout. Shares presentation query context for branding and state. |
| CSV export | `apps/web/src/features/results/results-csv.ts` | Preserves panel order, quotes text fields, protects against spreadsheet formulas and derives the filename from the event. |

## Contracts and transport

| Item | Path | Use |
| --- | --- | --- |
| HTTP and refresh | `apps/web/src/shared/http/client.ts`, `apps/web/src/shared/http/refresh.ts` | `request`, `jsonRequest`, `ApiError` and `eventRefresh` with four-second foreground polling. |
| Dashboard and teams | `packages/contracts/src/dashboard.ts`, `packages/contracts/src/teams.ts` | Presenter, upcoming and recent pitches, progress and each team's ballot status for the viewer. |
| Standings and ranking | `packages/contracts/src/standings.ts`, `packages/contracts/src/ranking.ts` | Viewer-scoped totals and judge-score visibility. `rankStandings` and `rankResults` share dense ranking for teams with every ballot submitted. |
| Presentation and rubric | `packages/contracts/src/lifecycle.ts`, `packages/contracts/src/rubric.ts` | Presenter, ordered teams and lifecycle commands, plus the ten official RIXON 26 criteria. |
| Final results | `packages/contracts/src/results.ts`, `apps/api/src/features/results/routes.ts` | `resultsSchema` and `Results` describe the completed event, panel, maximums and ranked rows with per-judge totals. The organizer-only `GET /api/results` sends `Cache-Control: no-store` and returns `409 RESULTS_NOT_READY` until close. |

## Verification

| Item | Path | Use |
| --- | --- | --- |
| Browser workflows | `e2e/redesign.spec.ts`, `e2e/judging.spec.ts`, `e2e/organizer.spec.ts` | Redesign and existing judge and organizer workflows, role boundaries, responsive layout and scoring privacy. |
| Browser fixtures | `e2e/fixtures.ts`, `playwright.config.ts` | Guarded disposable database, official rubric, sign-in and overflow checks for the three approved viewports. Chromium saves explicit PNGs under `output/ui-redesign/e2e-layouts/`. |
| Release review | [Spec 58 verification record](inventory/58-verification-pass.md) | Clean-install evidence, acceptance checks, token audit and screen comparisons. |
