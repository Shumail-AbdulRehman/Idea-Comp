# Agent guide

Read [AGENTS.md](../../AGENTS.md), the [revision architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md) and [inventory](INVENTORY.md). Select one numbered spec and use its dependency and ownership fields.

- Keep session, roster and scoring checks in the API. Use existing query keys, validated DTOs, shared UI patterns and feature route descriptors.
- Verify a path or package export before relying on it. If a parallel unit needs a shared file, coordinate with its owner.
- Keep implementation tests scoped to the changed boundary in Vitest. Spec 33 owns Playwright. Spec 34 owns all-suite verification, visual captures and the final inventory merge.
- Write reusable changes in the spec's inventory fragment. Give the lead the commands, outputs and blockers. The lead updates status and evidence in the tracker after verification.
- Keep fixture data and test sessions in a disposable PostgreSQL database. Initialize the active app through the organizer bootstrap and leave its roster empty for the operator.
