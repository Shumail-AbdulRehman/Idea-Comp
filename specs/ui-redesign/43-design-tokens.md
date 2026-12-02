# Spec 43 — Design tokens and fonts

**Status:** Done
**Depends on:** Spec 42
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/styles/tokens.css`, `../apps/web/src/shared/styles/globals.css`, `../apps/web/src/shared/styles/tokens.test.ts`, `../apps/web/public/fonts/`, `ui-redesign/inventory/43-design-tokens.md`
**Reuses:** `../design/r2/v3/style.css`, `DESIGN-SYSTEM.md#tokens`, `DESIGN-SYSTEM.md#typography`

## Goal

Make every token in DESIGN-SYSTEM.md exist in the app, with the two faces loaded. Screens that still use old token names keep rendering until their own spec restyles them.

## Scope

- Replace the palette, semantic roles, radii, control sizes, shadow and easing tokens in `tokens.css` with the closed list in DESIGN-SYSTEM.md.
- Keep each old token name that a feature stylesheet still reads (`--slate-*`, `--navy-950`, `--stage-*`, `--blue-*`, `--mint-*`, `--amber-200`, `--amber-800`, `--primary*`, `--sidebar-*`, `--board-*`, `--rank-*`, `--rail`, `--region`, `--pad`, `--panel-radius`, `--button-radius`, `--control-size`, `--muted`, `--selection`, `--error-text`) as an alias that points to the nearest new token, under a "legacy aliases" heading. Spec 58 removes the aliases that nothing uses any more.
- Check Cabinet Grotesk's licence from its official Fontshare download. If it allows self-hosting on the web, add the weight 800 woff2 file and its licence to `apps/web/public/fonts/` and declare it in `globals.css` with `font-display: swap`. If not, point `--font-display` at Geist and record why.
- Set the base body type, the focus ring, the selection colour and the reduced-motion rule in `globals.css`.

## Explicit non-scope

- Component styles → spec 44.
- Removing unused legacy aliases → spec 58.

## Reuse first

- Keep the existing Geist face declaration and file.

## Steps

1. Transcribe the tokens. Add the aliases.
2. Do the font check and record the licence outcome in the Log.
3. Write `tokens.test.ts`. It reads `tokens.css` as text and checks that every token named in DESIGN-SYSTEM.md is declared, and that no raw colour appears outside the palette block.

## Done when

- [x] `npm test -- apps/web/src/shared/styles/tokens.test.ts` passes: every DESIGN-SYSTEM.md token is declared, and raw colours appear only in the palette block. [unit]
- [x] The Log records the Cabinet Grotesk licence outcome and the face actually used. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Focused token tests: 2 passed. The official Cabinet Grotesk archive contains ITF Free Font License v2.0, whose section 01 permits using the font on the licensee’s own site via CSS @font-face. The app uses the original Cabinet Grotesk 800 WOFF2 with Geist as the fallback. The three legacy layout dimensions retain their prior values pending their removal because the approved system has no corresponding tokens. Wave 1: 86 unit tests passed, 6 optional PostgreSQL tests skipped, 0 failures. Typecheck, lint and build passed.
