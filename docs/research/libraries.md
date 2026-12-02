# Library contracts checked

Checked 2026-12-02. No application has been scaffolded. Recheck concrete exports against installed versions before binding them in a spec.

| Contract | Evidence |
| --- | --- |
| Prisma interactive transactions and configurable isolation | [Prisma ORM v7 transaction reference](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions) |
| Socket.IO connection middleware and server-side rooms | [Socket.IO middleware](https://socket.io/docs/v4/middlewares/) and [Server API](https://socket.io/docs/v4/server-api/) |
| Vite development/production split | [Vite getting started](https://vite.dev/guide/) |
| Vitest unit test configuration | [Vitest guide](https://vitest.dev/guide/) |
| Isolated browsers for multi-user UI tests | [Playwright browser contexts](https://playwright.dev/docs/browser-contexts) |

## Implementation bootstrap

Checked 2026-12-02. The Vite workspace installs its React and Tailwind plugins from the package registry and pins the resolved dependencies in `package-lock.json`. The preview font ships locally under the included Geist license. The dashboard uses React Router feature descriptors and the approved local shadcn-compatible UI primitives. See [Vite](https://vite.dev/guide/), [Tailwind's Vite integration](https://tailwindcss.com/docs/installation/using-vite) and [shadcn Button](https://ui.shadcn.com/docs/components/button).

Migrations were tested using a disposable PostgreSQL 16 cluster. For real application deployment, provide a PostgreSQL URL and an HTTPS origin. No application authentication is enabled until spec 08.
