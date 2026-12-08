# Inventory — UX overhaul (r5)

This inventory reflects the r5 implementation and folds in the [spec inventory fragments](inventory/). The earlier [judge panels](../judge-panels/INVENTORY.md), [navigation](../nav-redesign/INVENTORY.md) and [multi-event](../multi-event/INVENTORY.md) inventories cover the underlying product.

## Shared styles, shell and components

| Piece | File under `apps/web/src/shared/` | Use |
| --- | --- | --- |
| Palette, fonts and layout tokens | `styles/tokens.css` | r5 adds stage contrast, page widths, responsive spacing, drawer easing and motion durations. |
| Browser surfaces | `styles/globals.css` | Selection, scrollbar, caret, focus-visible and reduced-motion rules. |
| Component styles and motion | `ui/ui.css` | Content fade, skeleton shimmer, menu, modal, drawer, live pulse, stage, and toast motion. Motion keyframes sit inside the no-preference media query. |
| `Button`, `Badge`, `Panel`, `Segmented`, `PageHead`, `cn` | `ui/button.tsx`, `ui/badge.tsx`, `ui/panel.tsx`, `ui/segmented.tsx`, `ui/page-head.tsx`, `ui/utils.ts` | Use the shared variants, counts, panels, filters, headings and class names. |
| `WorkspaceShell`, `Shell`, `AccountMenu` | `ui/shell.tsx`, `ui/shell.css` | Sticky brand, event switcher, account menu, optional tabs, lifecycle and freshness. Organizer options come from the events list. The judge uses a static event pill. Nested tabs match by longest path after exact matches. |
| `Menu` | `ui/menu.tsx` | Trigger, alignment and item definitions. A disabled reason is visible and announced. |
| `Dialog`, `Drawer` | `ui/dialog.tsx`, `ui/drawer.tsx`, `ui/overlay.css` | Shared native overlay, pending close guard and focus restoration. Drawer adds optional chip and metadata. |
| `Toast` | `ui/toast.tsx` | Message and optional dismissal callback. Exits at 2.05 s and dismisses at 2.2 s. |
| `PageSkeleton`, `PageState`, `usePageFreshness` | `ui/loading.tsx`, `ui/loading.css`, `ui/page-state.tsx` | Cold-query skeleton after 200 ms and one polite busy status. Content persists on refetch and reports freshness to the frame. Keys are `events`, `setup`, `control`, `teams`, `judges`, `criteria`, `results`, `desk`, `jteams`, `brief`, `score` and `board`. |
| `RunOfShow`, `pitchLabel` | `ui/run-of-show.tsx`, `ui/run-of-show.css` | Pitch-ordered links with state, accessible names, optional score or ballot fraction, and a state legend. The strip scrolls internally on phones and brings the active pitch into view. |

The verification pass recorded two legacy consumers outside the current shared paths. The role frames still call the `LoadingPage` layout adapter while the session loads. Setup's `MakeCurrentDialog` still has its own native dialog implementation in `features/presentation/organizer-frame.tsx`. [Verification pass](21-verification-pass.md)

## Frames, queries and contracts

| Piece | File | Use |
| --- | --- | --- |
| `OrganizerFrame`, `OrganizerShell` | `apps/web/src/features/presentation/organizer-frame.tsx` | Organizer session guard, cached event shell, scope-specific tabs and sign-out. |
| `JudgeFrame`, `ReadingState`, `eventLabels`, `judgeTeamsQuery`, `owedJudgeTeams` | `apps/web/src/features/session/judge-frame.tsx` | Judge session guard, common roster, owed count and freshness. Owed means unsubmitted for a pitch earlier than the current presenter. |
| `useEvents`, `useOrganizerEvent`, `useCreateEvent`, `useMakeCurrent`, `eventPaths` | `apps/web/src/features/organizer-event/event-api.ts` | Event list and event summary caches, event creation and switching. `cachedEvent` can come from the list while the detail loads. |
| `dashboardQuery` | `apps/web/src/features/dashboard-live/dashboard-query.ts` | Shared judge dashboard query. |
| `request`, `jsonRequest`, `ApiError`, `eventRefresh` | `apps/web/src/shared/http/client.ts`, `apps/web/src/shared/http/refresh.ts` | Contract-parsed requests and the 4 s refresh policy with focus and reconnect. |
| `resultsSchema` | `packages/contracts/src/results.ts` | Judging responses have `final: false` and pitch-ordered waiting rows. Final responses have `final: true` and an empty waiting list. Older completed response shapes are normalized. |
| `rankResults`, `rankStandings`, `MAX_PANEL_SIZE` | `packages/contracts/src/ranking.ts` | Full-panel ranking with shared ranks for ties. |
| `eventSummarySchema`, `presentationSchema`, `presenterCommand`, `lifecycleCommand`, `setupSchema`, `judgeChanges` | `packages/contracts/src/events.ts`, `packages/contracts/src/lifecycle.ts`, `packages/contracts/src/configuration.ts` | Event, stage, setup and judge account contracts. |

The organizer Results endpoint in `apps/api/src/features/results/routes.ts` uses the same ranking rules for Judging and Completed. Its serializable read counts submitted panel ballots for waiting teams. Setup returns 409.

## Screen and interaction owners

Paths in this table are relative to `apps/web/src/features/`.

| Screen | Implementation | Reusable behavior |
| --- | --- | --- |
| Sign-in | `session/sign-in.tsx`, `session/session.css` | One credential form, password reveal, inline pending and error states, and role-based navigation. The sign-in styles are scoped away from the ended-event view. |
| Events | `events/events.tsx`, `events/route.tsx` | Current summary, event list and New event dialog. New events open their Setup checklist. |
| Setup | `event-setup/setup-checklist.tsx`, `presentation/route.tsx` | Five readiness steps with existing roster and criteria data. The event root chooses Setup, Control room, or a Results redirect based on status. |
| Control room | `presentation/presentation.tsx`, `presentation/route.tsx` | Stage actions, pitch strip, Who to chase, tally, close guard and ballot matrix. The route owns presenter and lifecycle writes. |
| Organizer Teams | `organizer-setup/setup.tsx`, `organizer-setup/roster-team.tsx`, `organizer-setup/roster-team-row.tsx` | Status filters and search. The team query parameter opens the details/edit drawer. Registration and member fields are in `team-registration-fields.tsx` and `team-members.tsx`. |
| Organizer Judges | `organizer-setup/roster-judge.tsx`, `organizer-setup/roster-overlays.tsx` | Owed counts, masked ID, account actions, one-time credentials and guarded removal. |
| Roster import | `organizer-setup/roster-import.tsx`, `organizer-setup/route.tsx` | Setup-only CSV selection, preview and import. Original notes remain in the team drawer. Presentation data drives on-stage and owed cues. |
| Criteria | `criteria/criteria.tsx`, `criteria/route.tsx` | Scale chips, a lifecycle lock note and editing controls that match the event state. |
| Organizer Results | `results/results.tsx`, `results/route.tsx`, `results/results-csv.ts` | Provisional standings, waiting teams and final standings. Print and CSV export are final-only. A current completed event can reopen from Results. |
| Judge Desk | `dashboard/dashboard.tsx`, `dashboard-live/route.tsx` | Stage, owed links, pitch strip, next pitches and latest ballot scores. On-stage scores can come from the judge's own ballot. |
| Judge Teams | `teams/teams.tsx` | Filters, search and actions by ballot state. Older submitted scores load from the individual ballot endpoint as the row becomes visible. |
| Team Brief | `teams/profile.tsx`, `team-profile/team-profile.tsx` | Shared registration and roster summary used by brief and drawer. The brief uses three, two or one columns by viewport and offers the scoring action for the ballot state. |
| Scorecard | `evaluation/evaluation.tsx`, `evaluation/route.tsx`, `evaluation/unsent-scores.ts` | Local unsubmitted picks, keyboard scoring, phone dock, review dialog and final read-only receipt. Success uses a toast before returning to the Desk. |
| Leaderboard | `leaderboard/leaderboard.tsx`, `leaderboard/route.tsx` | Ranked totals and a waiting list with actions governed by the current judge's ballot state. Hidden scores stay out of the view. |

## Browser verification

- `e2e/fixtures.ts` and `e2e/data.ts` provide the isolated PostgreSQL panel, browser sessions and helpers for menu, drawer and layout checks.
- `e2e/ux-overhaul.spec.ts` covers 15 scenarios across both roles. The whole suite runs with a single Chromium worker against `pitchrank_e2e`.
- [Spec 20 captures](../../output/ux-overhaul/20/) and [final viewport captures](../../output/ux-overhaul/21/) cover 15 screens and states at 1440×900, 1024×768 and 390×844. The [run report](../../docs/planning/ux-overhaul/codex-run-report.md) records counts and differences from the approved gallery.
