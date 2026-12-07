# Repo survey — ux-overhaul (2026-12-07)

```
85e4774 judge-panels: specs 89-98, 1-20 judges per event, placement and UX fixes
6fbda85 judge-panels: specs 88-98, keep current design, Codex brief
f8db61b judge-panels: brief, intake, survey and r4 design brief
aa01938 nav-redesign: mark spec 86 Done in tracker
d2304de nav-redesign W4: spec 86 verification (335 unit, 38 browser tests)
e2f84e0 nav-redesign W3: spec 85 browser suite (38 tests)
afa5b05 nav-redesign W2: specs 83, 84 UX pass on organizer screens
c1f2420 nav-redesign W1: spec 82 navigation (page tests follow in W2)
c7178b4 nav-redesign: approved navigation, specs 81-86 and Codex brief
5c55bdf multi-event W4-W6: specs 69, 75, 76, browser suite 79, verification 80
c1e89af multi-event W3: specs 64-68, 72-74, 78
a599326 multi-event W2: specs 63, 71, 77
4b0e09e multi-event W1: specs 60, 61, 62, 70
664c18a multi-event: Codex run brief
5d8e160 multi-event: approved design r3 and specs 59-80
 M .impeccable/hook.cache.json
?? .impeccable/live/
?? apps/web/.impeccable/
?? design/r5/
?? docs/planning/ux-overhaul/
```

## Web app
- React 19, Vite, Tailwind v4 via CSS `@theme` (no tailwind.config), shadcn-style primitives in `apps/web/src/shared/ui` (badge, button, panel, segmented, page-head, toast, shell, loading), Lucide icons, React Query with `eventRefresh` (refetch every 4 s, on focus, on reconnect).
- Tokens: `apps/web/src/shared/styles/tokens.css` (ink/gray/red/green/amber palette, Geist UI + Cabinet Grotesk display, radii 6/10/16, `--ease-out`, `--ease-in-out`).
- Routes: one `route.tsx` per feature under `apps/web/src/features/*`, composed by `apps/web/src/app/routes.tsx`.

## Loading — what is actually on disk
- `shared/ui/loading.tsx` has 8 layouts: desk, scorecard, list, board, brief, control, results, roster.
- Organizer Teams, Judges, Events, Criteria and legacy setup all use the same `roster` layout.
- `OrganizerFrame` (presentation/organizer-frame.tsx) and every organizer route return `<LoadingPage withShell>` while session, event or page data is pending; the real `OrganizerShell` (top bar, event header, tabs) is only rendered after all of them resolve, so each tab switch unmounts the header and tabs and shows a fake shell.
- Requests run in sequence: session → event → page data (judge: session → dashboard → teams), so one navigation can show two or three different skeletons in a row.

## The team warning
- `organizer-setup/setup.tsx`: `needsMemberReview()` drives the "Member details need review" badge (line ~433) and the "Needs review N" filter button (line ~661).

## Current screens reviewed
- `output/judge-panels/98/*.png` (organizer, live since 2026-12-07) and `output/judge-panels/97/redesign/*.png` (judge).
