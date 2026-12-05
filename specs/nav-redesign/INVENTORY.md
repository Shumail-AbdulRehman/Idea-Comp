# Inventory — organizer navigation redesign

The [multi-event inventory](../multi-event/INVENTORY.md) covers the API and shared event data. The organizer uses the hooks, `eventPaths`, and `useMakeCurrent` in `apps/web/src/features/organizer-event/event-api.ts`, along with `AccountMenu`, `Badge`, `Button`, `Panel`, `Segmented`, `LoadingPage`, and `ReadingState`.

| Item | Path | Use |
| --- | --- | --- |
| Organizer `WorkspaceShell` | `apps/web/src/shared/ui/shell.tsx`, `shell.css` | Renders the global Events bar, breadcrumb, status chips and scoped tabs. Keeps the desktop tab row sticky and reveals the active tab on phones. |
| `OrganizerShell` and `MakeCurrentDialog` | `apps/web/src/features/presentation/organizer-frame.tsx` | Derive tabs and header state from event data. Share the confirmation dialog and live-judging lock with Events. |
| Event route root | `apps/web/src/features/presentation/route.tsx` | Routes a non-current Setup event to Teams and a completed past event to Results. |
| Events and `NewEvent` | `apps/web/src/features/events/events.tsx`, `events.css` | Show the current event and linked event rows. The New event dialog stays mounted through creation and the list refresh that precedes navigation to Criteria. |
| Criteria workspace | `apps/web/src/features/criteria/criteria.tsx`, `criteria.css` | Shows scorecard totals and mode-specific controls, including the inline editor and the empty scorecard action. |
| Control room | `apps/web/src/features/presentation/presentation.tsx`, `presentation.css` | Shows the stage action, disabled-state explanations, and a ballot matrix with an accessible status key and mobile seat labels. |
| Teams and Judges | `apps/web/src/features/organizer-setup/setup.tsx`, `setup.css` | Offer an add action in empty rosters, retain the three judge seats, and keep editors mounted while the action moves after the first save. |
| Results | `apps/web/src/features/results/results.tsx`, `results.css` | Shows event-aware waiting states, a responsive podium and standings, CSV export, and print output with the event name. |
| Navigation browser flows | `e2e/nav-redesign.spec.ts`, `e2e/fixtures.ts` | Exercise sign-in, event redirects, scoped navigation, Judges first use, and three viewport sizes. The shared sign-in helper waits for the organizer's event tab or the judge's Desk link. |
| Existing workflows | `e2e/multi-event.spec.ts`, `e2e/organizer.spec.ts`, `e2e/redesign.spec.ts` | Cover switching events, roster changes, judging status, export, and layout through the global and event navigation. |

Each feature retains its focused unit tests. The [inventory fragments](inventory/) link each change to its spec. The [final verification log](86-verification-pass.md#log) records the clean-install checks, browser re-checks, and visual findings. Screenshots are in [output/nav-redesign](../../output/nav-redesign/).
