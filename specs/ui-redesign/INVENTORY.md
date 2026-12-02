# Inventory — UI redesign

What already exists, so no spec rebuilds it. The base list is [../INVENTORY.md](../INVENTORY.md). Specs add their fragments under `inventory/`.

| Thing | Path | Notes |
| --- | --- | --- |
| Button | `apps/web/src/shared/ui/button.tsx` | cva variants. Spec 44 restyles it and adds variants |
| Badge | `apps/web/src/shared/ui/badge.tsx` | tones plus a dot. Spec 44 adds the live and warn tones |
| Panel | `apps/web/src/shared/ui/panel.tsx` | section wrapper |
| `cn` | `apps/web/src/shared/ui/utils.ts` | class merging |
| Judge shell | `apps/web/src/shared/ui/shell.tsx` | the rail today; spec 47 turns it into a top bar |
| Organizer shell and frame | `apps/web/src/features/presentation/organizer-frame.tsx` | the session guard and the shell |
| Judge frame | `apps/web/src/features/session/judge-frame.tsx` | the session guard and `ReadingState` |
| HTTP client | `apps/web/src/shared/http/client.ts` | `request`, `jsonRequest`, `ApiError` |
| Refresh policy | `apps/web/src/shared/http/refresh.ts` | `eventRefresh`, 4-second polling |
| Dashboard contract | `packages/contracts/src/dashboard.ts` | presenter, upcoming, recent, progress |
| Judge teams contract | `packages/contracts/src/teams.ts` | each team with the viewer's `ballotStatus` |
| Standings contract | `packages/contracts/src/standings.ts` | ranks, totals, per-judge visibility |
| Ranking rule | `packages/contracts/src/ranking.ts` | `rankStandings`, dense ranks |
| Presentation contract | `packages/contracts/src/lifecycle.ts` | `presentationSchema`, presenter and lifecycle commands |
| Rubric | `packages/contracts/src/rubric.ts` | the RIXON 26 criteria |
| Geist font | `apps/web/public/fonts/Geist-Variable.woff2` | self-hosted |
| Icons | `lucide-react` | the only icon set |
