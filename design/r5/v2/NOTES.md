# r5 v2 — animate

v1 copied unchanged, then motion added in `motion.css` plus three small behaviours in `app.js` (stage handoff, toasts, slow-network loading demo). Gate first: anything done tens of times a session (tab switches, filters, scoring keys 1–5, moving the highlighted criterion) does **not** move.

## Motion table

| Element | Trigger | Property | Duration | Easing | Purpose | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| Buttons, picks, segmented | press | transform scale .97 | 120 ms | ease | Feedback | none (static) |
| Buttons, tabs, menu items | hover | background, border, color | 150 ms | ease | Feedback | instant |
| Page content | skeleton → loaded | opacity 0 → 1 | 180 ms | `--ease-out` | Prevent a jarring swap | instant |
| Skeleton bones | while loading | shimmer translateX | 1.4 s loop | linear | State indication | static grey |
| Skeleton appears | navigation | shown only after 200 ms | — | — | Avoid a flash on fast loads | same |
| Menus (switcher, account, row ⋯) | open | opacity, scale .97 → 1, translateY −4 px; origin at trigger | 160 ms | `--ease-out` | Spatial consistency | instant |
| Menus | close | — | instant | — | Speed | instant |
| Modal | open | opacity, scale .97 → 1 (centered) | 200 ms | `--ease-out` | Spatial consistency | instant |
| Scrim | open | opacity | 200 ms | ease | Prevent jarring change | instant |
| Drawer (team details, add team) | open | translateX 100% → 0 | 280 ms | `--ease-drawer` cubic-bezier(.32,.72,0,1) | Spatial consistency | instant |
| On-stage dot, Control room tab dot | always | ring scale .5 → 1.6, opacity .7 → 0 | 2 s loop | `--ease-out` | State: live | hidden ring |
| Stage panel name, next team | Bring next on stage | opacity, translateY 8 px → 0 | 260 ms | `--ease-out` | State change you just caused | instant |
| Run-of-show block fill | ballot arrives | height | 400 ms | `--ease-out` | State indication | instant |
| Matrix cell | ballot arrives | background, border | 300 ms | ease | State indication | instant |
| Progress bars | value changes | width | 400 ms | `--ease-out` | State indication | instant |
| Toast ("Ballot submitted", "Copied", "X is on stage") | show / hide | opacity, translateY 12 px | 200 ms in, 150 ms out | `--ease-out` / ease | Feedback | instant |

Rules: `transform` and `opacity` only (width/height only for bars and the fill, which have no transform equivalent at this size); never `ease-in`; never `scale(0)`; press scale is off on touch devices (`hover: none`).

## Loading behaviour (what the app must do)

1. The top bar and tabs never unmount; only the content area changes.
2. First load of a page: skeleton for that page, shown only if data takes over 200 ms.
3. Refetch every 4 s: no skeleton, no spinner. Values update in place (with the transitions above); "Live · updated just now" carries freshness.
4. Try it: tick **Slow network** in the yellow prototype bar, then move between tabs.
