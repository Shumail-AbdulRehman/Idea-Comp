# Spec 43 inventory

| Item | Path | Details |
| --- | --- | --- |
| Results Board design tokens | `apps/web/src/shared/styles/tokens.css` | Approved palette, semantic roles, typography, control sizes, radii, shadow and easing. Includes legacy names and layout dimensions for existing screens. |
| Base styles | `apps/web/src/shared/styles/globals.css` | Local font faces, 15 px Geist body type, tabular figures, keyboard focus ring, selection colors and instant CSS scrolling with reduced motion. |
| Cabinet Grotesk 800 | `apps/web/public/fonts/CabinetGrotesk-Extrabold.woff2` | Original static webfont from Fontshare, loaded with Geist as the fallback. |
| Cabinet Grotesk license | `apps/web/public/fonts/CabinetGrotesk-LICENSE.txt` | ITF Free Font License v2.0. Section 01 permits self-hosting on the licensee's own site and internal sharing for permitted use. Section 02 restricts redistribution. [Official Fontshare download](https://api.fontshare.com/v2/fonts/download/cabinet-grotesk) |
| Token checks | `apps/web/src/shared/styles/tokens.test.ts` | Verifies documented declarations and confines raw colors to the approved palette. |
