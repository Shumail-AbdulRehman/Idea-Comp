# Spec 49 inventory

- **JudgeDashboard** in `apps/web/src/features/dashboard/dashboard.tsx` renders the current presenter and ballot action, stage-clear state, outstanding ballots, upcoming pitches and locally formatted recent ballots using shared primitives.
- **RunOfShow** in `apps/web/src/features/dashboard/run-of-show.tsx` links the ordered roster by ballot and stage status and starts with the presenter visible on phones.
- **dashboardQuery(userId)** in `apps/web/src/features/dashboard-live/dashboard-query.ts` shares the authenticated dashboard query options, cache key and refresh policy with other judge screens.
- **Judge workspace** in `apps/web/src/features/dashboard-live/route.tsx` binds the protected dashboard and judge roster, with shared ReadingState feedback.
