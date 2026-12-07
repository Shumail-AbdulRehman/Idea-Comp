# Agent guide — UX overhaul (r5)

Read [`../multi-event/AGENT-GUIDE.md`](../multi-event/AGENT-GUIDE.md) first; its rules apply with `multi-event` replaced by `ux-overhaul` (inventory fragments in `specs/ux-overhaul/inventory/`, screenshots in `output/ux-overhaul/<spec>/`). Product rules have moved on since then: panels are 1–20 judges ([`../judge-panels/88-panel-and-ux-decisions.md`](../judge-panels/88-panel-and-ux-decisions.md)); rule changes in this set are in [spec 00](00-ux-overhaul-decisions.md).

1. Read in this order: this file, [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md), [INVENTORY.md](INVENTORY.md), [spec 00](00-ux-overhaul-decisions.md), then your one spec.
2. **Open the approved design before building a screen.** `design/r5/v3/index.html` opens straight from disk; its yellow bar switches screens and has Slow network, Offline and Show loading toggles. `design/r5/gallery.html` shows every page at three sizes. Rebuild screens in the app's React components and tokens; never paste prototype HTML, CSS or scripts. The prototype's numbers are demo data.
3. **Keep the shipped palette and fonts.** The user approved an evolution, not a new look (a new look, r4, was rejected). Name only tokens in DESIGN-SYSTEM.md; no raw colours in app code.
4. One spec per session. Edit only the files in your spec's `Owns`. If another file must change, stop, explain in your Log, set `Blocked`.
5. Never touch the live server or its database. Use only the disposable databases on `127.0.0.1:55433`.
6. Unit commands: `npm test -- <file>`, then `npm test -- --maxWorkers=2`, `npm run typecheck`, `npm run lint`, `npm run build`. No browser suite outside spec 20.
7. **Screen specs — visual check.** Run the app against `pitchrank_dev`, screenshot your screen at 1440×900, 1024×768 and 390×844 into `output/ux-overhaul/<spec>/`, compare with the same screen in `design/r5/gallery.html`, and add a findings table (finding, fix) to your Log. Check: same structure as the prototype, no sideways scroll, touch targets ≥44px, loading skeleton matches the page.
8. Record what you created in `specs/ux-overhaul/inventory/NN-<slug>.md`. Do not edit INVENTORY.md or PROGRESS.md rows other than your own.
9. Before finishing: set `Status`, tick proven `Done when` boxes, add a dated Log entry with test counts, update your PROGRESS.md row.
10. Git: under Codex the sandbox keeps `.git` read-only — the operator commits between waves.
