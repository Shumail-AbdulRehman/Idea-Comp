# Design system — Results Board

Source: `design/r2/v3` (approved 2026-12-02). This is a closed list. A token that is not here does not exist. Raw colour values appear only in this file and in `design/`.

## Tokens

### Palette

| Token | Value | Use |
| --- | --- | --- |
| `--ink-950` | #0C1220 | Primary text, primary buttons, the stage panel |
| `--ink-900` | #141B2B | Stage panel, raised |
| `--ink-800` | #1E2738 | The "next up" half of the stage console |
| `--ink-700` | #2C374C | Borders on dark surfaces |
| `--ink-300` | #A9B3C6 | Quiet text on dark surfaces |
| `--ink-200` | #CBD2DF | Body text on dark surfaces |
| `--gray-50` | #F5F6F8 | Canvas |
| `--gray-100` | #ECEEF2 | Sunken wells, unscored targets |
| `--gray-200` | #E1E4EA | Hairlines |
| `--gray-300` | #CBD0D9 | Strong lines, disabled fills |
| `--gray-500` | #5F687B | Tertiary text (at least 4.9:1 on the canvas) |
| `--gray-600` | #4D5669 | Secondary text |
| `--white` | #FFFFFF | Surfaces |
| `--red-500` | #E5484D | On air only: the on-stage dot, the stage action |
| `--red-700` | #B42318 | On-air text, error text |
| `--red-50` | #FDEDEC | On-stage row wash, error field wash |
| `--green-600` | #1D8A5A | Scored, complete |
| `--green-700` | #13694A | Scored text |
| `--green-50` | #E5F4EC | Scored wash |
| `--amber-400` | #E9A23B | Missed-ballot border |
| `--amber-700` | #9A5B06 | Missed-ballot text |
| `--amber-50` | #FCF0DC | Missed-ballot wash |
| `--blue-500` | #3B6FF5 | Focus ring only |

### Semantic roles

`--canvas` gray-50 · `--surface` white · `--sunken` gray-100 · `--text` ink-950 · `--text-2` gray-600 · `--text-3` gray-500 · `--line` gray-200 · `--line-strong` gray-300 · `--stage` ink-950 · `--stage-2` ink-800 · `--stage-text` ink-200 · `--live` red-500 · `--live-ink` red-700 · `--live-bg` red-50 · `--ok` green-600 · `--ok-ink` green-700 · `--ok-bg` green-50 · `--warn` amber-400 · `--warn-ink` amber-700 · `--warn-bg` amber-50 · `--focus` blue-500.

Colour meanings never move. Red means "on stage now" and errors, never decoration. Green means submitted. Amber means a ballot is owed for a team that has already pitched.

## Typography

- `--font-ui`: Geist (self-hosted, `apps/web/public/fonts/Geist-Variable.woff2`). Body 15/1.5 at weight 400. Labels 14 at 650. Small text 12 at 450. Tabular figures for every score, rank and count.
- `--font-display`: Cabinet Grotesk at 800, falling back to Geist at 800 (spec 43 decides, see spec 42). Display sizes: 64/0.9 (sign-in event name), 48 (team on stage), 40 (results podium score), 34 (page titles), 28, 24 (section totals). Letter-spacing −0.01em.
- No other faces. No italics.

## Spacing and layout

- A 4 px base. Steps: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48.
- Content measure: 1184 px max, centred, 28 px side padding (16 px under 640 px).
- Breakpoints: 1100 px (side panels stack), 900 px (two columns become one), 640 px (phone).
- Every grid child sets a minimum width of 0, so no screen scrolls sideways at 390 px.

## Shape

`--r-sm` 6 px (chips, pitch numbers) · `--r-md` 10 px (buttons, inputs, score targets) · `--r-lg` 16 px (panels, the stage). `--control` 40 px control height · `--target` 48 px score targets and phone touch targets. `--shadow-pop` for dialogs and toasts only. Panels are flat with a hairline border.

## Navigation

- A top bar, 60 px high: brand mark, event name and edition, pill tabs, then the event status chip and the signed-in name on the right. No side rail.
- Judge tabs: Desk, Teams, Leaderboard. Organizer tabs: Control room, Teams, Judges, Results.
- The current tab is a filled ink pill. Under 640 px the tabs move to their own row below the brand.
- The status chip reads "Judging open" with a red on-air dot, "Judging closed" in green, or "Setting up" in neutral.

## Components

- **Buttons**: primary (ink fill), live (red fill, only for the stage action: "Score this pitch", "Bring … on stage"), secondary (white with a line border), quiet (text only), ghost-on-dark (for the stage panel). Disabled buttons use a gray-300 fill and always have a visible reason next to them.
- **Badges**: neutral, ok, warn, live. Pill shape at 12 px, weight 650.
- **Segmented control**: pill group on `--sunken`; the pressed segment is white. Uses `aria-pressed`.
- **Stage panel**: the ink panel with the on-air cue ("On stage · Pitch 13 of 20"), the team name in display type, the project line and the actions. No timer: the user declined the pitch clock on 2026-12-02.
- **Run of show**: one slice per team in pitch order. Scored slices are green with a tick, owed slices amber with a dot, the on-stage slice is ink and widened to show the team name, later slices are white. On phones it scrolls sideways, starts at the current slice and fades at the right edge.
- **Tables**: 44 px minimum row height, a hairline between rows, numbers right-aligned and tabular. On-stage rows get the live wash.
- **Score targets**: five 48 px squares per criterion. Picked is ink fill with white text.
- **Cards**: white surface, hairline, `--r-lg`, 24 px padding.
- **Forms**: label above the field, 40 px inputs, an error message under the field in live-ink with an alert icon, and an error-wash border.
- **Dialogs**: native `dialog`, `--shadow-pop`, 480 px max width, the primary action on the right.
- **Toast**: ink pill at the bottom centre with a green tick and `role="status"`; above the phone dock on phones.

## States

Every interactive element has default, hover, pressed, focus-visible (2 px `--focus` ring, 3 px offset), disabled-with-reason, loading (the label stays and the control is disabled), and error. Empty states give one sentence and the next action.

## Motion

| Element | Trigger | Property | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| Buttons, tabs, segments | Hover or press | Colour; press scale 0.97 on fine pointers | 180 ms, press 100 ms | ease-out | Colour only |
| Score target | Pick | Colour, press scale 0.97 | 120 ms | ease-out | Instant |
| Running total | Score changes | Rise 4 px with a fade | 180 ms | ease-out | None |
| Active criterion | Auto-advance | Background; scroll into view | 180 ms; smooth scroll | ease | Instant scroll |
| On-air dot | While a team is on stage | Expanding ring | 2.4 s loop | ease-out | Static dot |
| Run-of-show slice | Presenter changes | Flex-grow | 280 ms | ease-in-out | Instant |
| Stage name | Presenter changes | Fade and rise 6 px | 220 ms | ease-out | None |
| Dialog | Open | Fade and scale from 0.96 | 220 ms | ease-out | Fade only |
| Toast | Submit or advance | Slides up, leaves the same way | 220 ms | ease-out | Fade only |

Easing: `--ease-out` cubic-bezier(0.23, 1, 0.32, 1) and `--ease-in-out` cubic-bezier(0.77, 0, 0.175, 1). Never animate numbers being read: no count-up totals and no leaderboard row reordering on refresh. No page transitions.

## Accessibility

Text contrast is at least 4.5:1 on every surface. A skip link comes before the top bar. Each score group is a `fieldset` with a `legend`, and keys 1–5 never fire while a text field or dialog has focus. Status is never shown by colour alone: there is always a tick, a dot or a word.
