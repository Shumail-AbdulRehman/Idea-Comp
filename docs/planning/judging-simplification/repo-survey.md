# PitchRank repository survey

The working directory has no Git metadata. The original 26-spec release is recorded in `specs/`. The application is an npm workspace with a React/Vite frontend, Express/Prisma/PostgreSQL API, shared Zod contracts, Vitest tests and a local Playwright suite.

At the beginning of this revision, the session route exposed a demo shortcut and the retained `@pitchrank.demo` users depended on demo configuration. Production-style organizer bootstrap already existed. The user email column was unique and the API normalized email. The setup DTO had three internal judge seats. Organizers could add teams and assign judges. Setup used inactive checkboxes without explicit remove actions. The event lifecycle required three active judges and locked roster membership on start.

Socket.IO spanned the API composition root, feature notifications, Vite proxy and browser live source. TanStack Query already owned displayed server state. The unlock endpoint moved submitted ballots back to drafts. Each judge's write guard already checked submitted status.

The approved Stage Desk interface has the necessary form panels, confirmations, status text and responsive workspace shell. The requested edits reuse those patterns.

Survey sources on 2026-12-02 include the root and API workspace manifests, `vite.config.ts`, `apps/api/src/app/`, `apps/api/src/features/session/`, `apps/api/src/features/configuration/`, `apps/api/src/features/ballot/`, `apps/api/prisma/schema.prisma`, `packages/contracts/src/`, `apps/web/src/features/` and `design/v3/`.
