# PitchRank agent guide

Read repository instructions, the product plan, this guide, ARCHITECTURE, DESIGN-SYSTEM and INVENTORY before starting a numbered spec. Open only one unit, check that its prerequisites are Done, inspect the actual files and run its applicable tests. Record exceptions in its dated Log.

Work in the smallest owned boundary. Feature modules register their own routes and use their own styles, fixtures and tests. Leave older preview versions and their approved v3 artifacts as design references. Reuse shared contracts, tokens, primitives and existing feature services. Never paste prototype code into the app.

Use GitHub issues and review PRs when a repository and remote exist. This workspace currently has neither. Run locally and update the spec and tracker together. Do not invent remote identifiers. In parallel, the lead owns status changes. Write each unit's reusable pieces in its own inventory fragment.

## Verification

- Focused unit or component tests use `npm test -- <file>`. Whole suite uses `npm test`.
- Run `npm run typecheck` and `npm run lint`, then `npm run build` for each implementation unit.
- Use Vitest and Testing Library. Test user-visible state and authorization boundaries. Mock only substitutes at the database, session, HTTP, socket and clock seams.
- The browser suite belongs to the e2e spec. Visual QA is a separate inspection, with captures at 1440 × 900, 1024 × 768 and 390 × 844.
- Put browser images in `output/playwright/`. Record real test counts, visual issues fixed and any checks requiring services.
- The final verification unit runs both suites from a clean install and folds the inventory.

## Review checklist

- Derive UI from the approved Stage Desk tokens and use nouns from the product plan.
- Validate inputs at the server edge and keep access checks at service or boundary level.
- Keep React state local when it is strictly visual. Keep durable reads in TanStack Query after live wiring.
- Use explicit dependencies rather than hidden mutable globals. Keep secrets, scores and remarks out of live invalidation events.
- Run the spec validator after status edits and keep the dated log append-only.
