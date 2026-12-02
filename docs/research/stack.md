# Stack research

Checked 2026-12-02. The brief selects React, TypeScript, Vite, Tailwind, shadcn/ui, React Router, TanStack Query, Lucide, React Hook Form, Zod, Express, Prisma, PostgreSQL, Socket.IO, JWT cookies and bcrypt. The follow-up removes containers. The local [React/Node patterns](../../.ai/plan-project/references/stack-patterns/react-node.md) govern workspace contracts and feature boundaries. No app dependencies are installed.

| Topic | Source and decision |
| --- | --- |
| Relational integrity | [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) supports composite foreign keys and row-level checks. Use these for same-competition records, uniqueness and integer score limits. |
| Concurrent writes | [Prisma ORM v7 errors](https://www.prisma.io/docs/orm/v7/reference/error-reference#p2034) and [Prisma ORM v6 transaction example](https://www.prisma.io/docs/orm/v6/prisma-client/queries/transactions) support bounded retry for serialization conflicts. Verify the selected Prisma release and its transaction API before pinning it. |
| Realtime | [Socket.IO delivery guarantees](https://socket.io/docs/v4/delivery-guarantees/) and [connection middleware](https://socket.io/docs/v4/middlewares/) inform the plan. Post-commit events invalidate queries. Reconnect fetches fresh HTTP data because events can be missed. Active sockets need separate session revocation because connection middleware runs once per connection. |
| Cookie requests | [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) describes tokens and origin checks. Use a same-origin app, reject untrusted origins and bind a CSRF token to the session for authenticated mutations. |
| Scoring controls | [WAI radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) gives keyboard behavior for a single selection per criterion. Set the demo's target to 44 px, above the [WCAG minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). |

## Tooling choices

- [Vite guide](https://vite.dev/guide/) describes local development and the production bundle. Use its dev proxy for same-origin API and Socket.IO requests and serve its production output from Express.
- [npm workspaces](https://docs.npmjs.com/cli/v11/using-npm/workspaces/) fits the locally available npm and keeps one lockfile for web, API and shared contracts.
- [Prisma ORM v7 transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions) confirms the interactive transaction API for v7. Favor the documented v7 package line, pin a compatible release when scaffolding, and keep migrations as the authority for SQL constraints.
- [Vitest](https://vitest.dev/guide/) supports colocated TypeScript unit tests. Add Playwright only in the final browser-test spec. Its [isolated browser contexts](https://playwright.dev/docs/browser-contexts) let one test act as multiple authenticated judges and an organizer.
- Keep server data in TanStack Query and form state in React Hook Form. Keep a collapsed rail, modal state and simple filters local or in the URL. A global store, queue or worker has no MVP consumer.

The review preview's Geist font and license are from [Vercel's Geist package](https://www.npmjs.com/package/geist), version 1.9.2 as verified by npm pack. The preview runs without network access.
