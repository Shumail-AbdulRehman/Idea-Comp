# Repo survey — UI redesign (2026-12-02)

- Not a git repository. Node 24.14.1. npm workspaces: `apps/web` (React 19, Vite 8, Tailwind 4 via `@tailwindcss/vite`, TanStack Query 5, react-router-dom 7, react-hook-form, lucide-react, Radix Slot, cva), `apps/api` (Express 5, Prisma 7, PostgreSQL 16), `packages/contracts` (zod 4).
- Styling is hand-written CSS per feature (`apps/web/src/features/*/*.css`) on tokens in `apps/web/src/shared/styles/tokens.css`; shadcn `components.json` exists but only Button/Badge/Panel primitives are used.
- Fonts: Geist Variable self-hosted at `apps/web/public/fonts/`. Icons: lucide-react.
- Judge routes: `/judge`, `/judge/teams`, `/judge/teams/:id`, `/judge/evaluations`, `/judge/evaluate/:id`, `/judge/leaderboard`. Organizer: `/organizer`, `/organizer/teams`, `/organizer/judges`. Sign-in: `/sign-in`.
- Existing approved design: `design/v1–v3` (Stage Desk), `DESIGN.md`. QA captures in `output/playwright/`.
- Check run: typecheck, lint, 66 Vitest tests pass; `npm audit --omit=dev` 0 vulnerabilities.
- UX gaps found in analysis: organizer has no results view; unsubmitted scores lost on reload; dashboard times rendered in UTC; nav rail spends 224 px on four links.
