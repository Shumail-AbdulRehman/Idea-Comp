# Agent guide — judge panels + UX fixes

Read [`../multi-event/AGENT-GUIDE.md`](../multi-event/AGENT-GUIDE.md) first; its rules apply with `multi-event` replaced by `judge-panels` for inventory paths and screenshots (`output/judge-panels/`). Then this set's [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md), [INVENTORY.md](INVENTORY.md), [spec 88](88-panel-and-ux-decisions.md) and your one spec.

**Keep the current look.** The user rejected a new visual style. Change placement, grouping and copy only. Never use anything in `output/judge-panels/rejected-r4/`.

The live site runs this app. Never touch the live server or its database; use the disposable databases on `127.0.0.1:55433` only.
