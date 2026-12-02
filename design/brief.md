# PitchRank design brief

Design a live judging workspace for three judges and an organizer. The highest priority is selecting five-point scores quickly while a pitch is in progress. Show the current presenter and the next action immediately. Communicate private results and incomplete submission counts in plain language.

Six review screens establish the visual system:

| Screen | What it must establish |
| --- | --- |
| Sign in | Competition context, email/password entry and a distinct demo-only area |
| Judge overview | Four individual metrics, current presenter, recent evaluations and connection status |
| Teams | Search, status filter, presentation order, own status and team submission count |
| Evaluation | Team context, a visible scale, five targets per row, progress, save status and confirmation |
| Leaderboard | Provisional standings, groups for tied top ranks, explicit score visibility, and a separate incomplete group |
| Organizer | Presentation controls, three-judge completion matrix, blocked close with a missing count, and navigation for setup |

Use Geist or Inter, white and light-gray surfaces, dark navy text, indigo/blue accents, and restrained borders/shadows. Keep the typography compact, with generous line length for labels, steady table geometry, and accessible status text. Judge actions must work on a small device. No marketing hero, illustrative photography, scrolling effects or ornamental animations. A reduced-motion preference must be respected. App components will eventually be built with React, Tailwind and shadcn/ui. The preview uses sample data only.
