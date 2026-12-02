# v3 · Refined review preview

The presenter action comes first on the judge overview. The score page uses a compact heading, a sticky summary on wide screens and a compact status strip on smaller ones. Mobile navigation opens on demand. The organizer sees how many ballots are missing and can find the relevant pairs in the matrix.

## Audit and changes

- The original small-screen navigation clipped the next label. Replaced it with a collapsible mobile menu.
- The draft summary was below the last criterion on phones. Added a compact, sticky summary so the visible state stays near the work.
- The desktop rail wrapped a common navigation label. Removed redundant glyphs and increased action touch heights.
- Corrected a sample team completion count that differed between the directory and standings. Kept separate ranked and incomplete groups, with explicit masked values.
- Bundled the offline Geist Sans variable font and its SIL OFL license from the `geist@1.9.2` npm package. Kept light indigo, deep navy text, semantic status colors, focus rings and a reduced-motion variant.

Sequential technical audit and polish limited to the review artifact. Navigation and native scoring inputs illustrate the layout. Scores and statuses are sample values. Sign-in, saving, role enforcement, realtime updates and other app behavior are specified in the product plan.

The mechanical scan also flagged the podium accents and heading levels. The three placements now use their tinted surfaces and text colors for distinction, with second-level headings.

Chromium rendered all six views at 320, 390, 768 and 1440 px with no page overflow or script errors. Verified five 44 px score targets per row, arrow-key selection, mobile menu open/close, local Geist loading and reduced-motion behavior. The final Impeccable detector returned no findings. These are design checks against the static preview.

## Revision after design review

The current preview replaces the earlier static screens. The judging desk gives the presenter and next action priority, with a progress ring and the next two scheduled pitches below. Each judge can open a team, change scores, see the criterion chart and running total, and submit using a single primary button. The confirmation dialog opens only after that action. Clicking a criterion bar jumps back to its controls.

The standings compare combined scores with horizontal bars and label tied teams together. Organizer progress bars count submitted ballots per judge. The role selector switches between all three judge examples and the organizer. Demo interactions use page memory, and reloading restores the starting example. This design artifact simulates scoring within one page. The private API, database and cross-browser synchronization belong to the future application.
