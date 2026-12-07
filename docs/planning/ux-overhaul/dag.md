# DAG — UX overhaul (2026-12-07)

| Spec | Depends on | Consumes |
| --- | --- | --- |
| 01 | 00 | decisions |
| 02 | 00 | decisions (results rule) |
| 03 | 01 | motion tokens, keyframes |
| 04 | 03 | Menu for switcher and account |
| 05 | 01 | bone colours, shimmer |
| 06 | 01 | tokens |
| 07 | 01 | tokens, type |
| 08 | 04, 05 | shell, skeletons |
| 09 | 08 | PageState, shell (Dialog via 03 implied) |
| 10 | 08 | PageState, MakeCurrentDialog, tabs by state |
| 11 | 06, 08 | run-of-show, PageState |
| 12 | 08 | PageState (Drawer, Menu, Dialog via 03 implied) |
| 13 | 08 | PageState, Drawer |
| 14 | 02, 08 | results contract, PageState |
| 15 | 06, 08 | run-of-show, PageState |
| 16 | 08 | PageState |
| 17 | 08 | PageState via 16's route |
| 18 | 08 | PageState, Dialog |
| 19 | 08 | PageState |
| 20 | 07, 09–19 | every screen |
| 21 | 00–20 | everything |

Waves: W0 00 · W1 01 02 · W2 03 05 06 07 · W3 04 · W4 08 · W5 09–19 · W6 20 · W7 21. Critical path 00 → 01 → 03 → 04 → 08 → screen → 20 → 21 (8 waves). W5 is 11 wide; every spec there owns its own feature folder and nobody edits `app/router.tsx`.
