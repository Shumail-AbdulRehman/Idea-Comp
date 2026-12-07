# Architecture — UX overhaul (r5)

Unchanged from [`../multi-event/ARCHITECTURE.md`](../multi-event/ARCHITECTURE.md), [`../nav-redesign/ARCHITECTURE.md`](../nav-redesign/ARCHITECTURE.md) and [`../judge-panels/ARCHITECTURE.md`](../judge-panels/ARCHITECTURE.md), except the points below.

## Invariants added by this set

1. **The shell never unmounts within a role.** Every organizer route renders the same `OrganizerFrame` → `OrganizerShell` element tree and every judge route the same `JudgeFrame` → shell tree, so React keeps the bar and tabs mounted across navigation. The shell renders from cached session and event data; only the content slot waits for page data.
2. **One skeleton per page.** `apps/web/src/shared/ui/loading.tsx` exports a skeleton per page (events, setup, control, teams, judges, criteria, results, desk, jteams, brief, score, board). Frames and routes pass the page's own skeleton; there is no generic fallback layout and no `withShell` skeleton that fakes the bar.
3. **Skeleton only on first load.** Content shows a skeleton only while its query has no data (React Query `isPending`), and only after 200 ms. Refetches (`eventRefresh`: every 4 s, focus, reconnect) never replace content.
4. **Freshness is shell state.** The frame derives Live / Reconnecting from its page query (failed refetch with data kept → Reconnecting) and passes it to the tab row.
5. **Event root by state.** `/organizer/events/:eventId` renders the Setup checklist for a Setup event, the Control room for a judging (current) event, and redirects to Results for a closed one. Old paths keep working.
6. **Results while judging.** The organizer results endpoint answers for Judging and Completed events (Setup still 409). Ranking is unchanged (`rankResults`: a team is ranked only when every judge has submitted, by total, ties share a rank); the response says whether it is final and lists teams still waiting.
7. **"Owed"** = a pitched team (pitch order before the team on stage) that a judge has not submitted. It is derived on the client from the presentation view, as today.
8. Hot files are designed out: each screen spec owns its feature folder; `apps/web/src/app/router.tsx` composes feature routes and nobody edits it.

## Owners

| Area | Spec |
| --- | --- |
| Tokens, globals, motion | 01 |
| Results contract + API | 02 |
| Shared shell (bar, switcher, tabs, lifecycle, freshness) | 04 |
| Page skeletons | 05 |
| Run-of-show component | 06 |
| Sign-in | 07 |
| Frames, event API hooks | 08 |
| Events | 09 |
| Event root route + Setup checklist | 10 |
| Control room | 11 |
| Teams + Judges (organizer-setup) | 12 |
| Criteria | 13 |
| Results | 14 |
| Judge desk | 15 |
| Judge teams | 16 |
| Team brief | 17 |
| Scorecard | 18 |
| Leaderboard | 19 |
| Shared primitives (drawer, menu, toast restyle) | 03 |
| Browser suite | 20 |
| Verification | 21 |
