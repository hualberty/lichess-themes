# Lichess Themes — Plan

A browser extension that applies Monkeytype themes to Lichess, with optional
matching board.

## Why it's feasible

**Lichess side.** Lichess's site colors are CSS custom properties
(`--c-bg`, `--c-font`, `--c-primary`, …), defined in `ui/lib/css/theme/_theme.*.scss`
in lichess-org/lila. Many are derived from a few base colors with `color-mix()`,
so overriding the base variables recolors most of the site.

- The board is a background image on `cg-board`. Highlights (`last-move`, `selected`,
  `check`, `move-dest`) are separate square classes in `board/_chessground.scss`.

**Monkeytype side.** All 188 themes live in one TypeScript file
(`frontend/src/ts/constants/themes.ts`). Each has the same 10 keys:
`bg, caret, main, sub, subAlt, text, error, errorExtra, colorfulError, colorfulErrorExtra`.

## Color mapping (first draft — tune by eye)

| Lichess variable | From Monkeytype |
|---|---|
| `--c-bg-page` | `bg` |
| `--c-bg`, `--c-bg-box`, `--c-bg-high`, `--c-bg-popup` | `subAlt` |
| `--c-bg-mid`, `--c-bg-low`, zebra rows | `subAlt` mixed toward `text` (5–15%) |
| `--c-font`, `--c-font-clear` | `text` |
| `--c-font-dim`, `--c-border` | `sub` |
| `--c-primary`, `--c-link`, `--c-brag` | `main` |
| `--c-bad`, `--c-error` | `error` |
| `--c-good`, `--c-secondary` | `main` by default; the popup's "Green for rating gains" toggle keeps Lichess's green |

**Board (optional):** light squares = `text` mixed with `bg`, dark squares = `sub`
or `subAlt`. Generated as an inline SVG, so no image files are needed.
Last move = `main` at about 40% alpha, selected = `main`, check = `error` glow.

**Pieces: tried and dropped.** A recolored piece set (Lichess's cburnett, in
the theme's text and background colors, or black pieces in the accent) was
built and tested on real Lichess, then removed. Monkeytype has no pieces, so
there's nothing to match; recoloring only made pieces less readable (a light
accent made both sides near-white); and it replaced whatever piece set the
player had chosen with one set. Players keep their own Lichess pieces.

## Architecture

- **Framework:** TypeScript + [WXT](https://wxt.dev) (Manifest V3; builds for
  both Chrome and Firefox from one codebase).
- **Build step:** a script parses Monkeytype's `themes.ts`, applies the mapping,
  and writes `themes.json`. It runs at build time, so there's no runtime
  dependency on Monkeytype.
- **Content script** (`lichess.org/*`, runs at `document_start` so the page
  doesn't flash its default colors): reads the selected theme from
  `chrome.storage.sync` and injects one `<style>` with the variable overrides.
  It reacts to storage changes, so switching themes is instant.
- **Light vs dark:** compute the luminance of `bg`. Build on top of Lichess's own
  dark or light base, so any variables we don't override still fit.
- **Popup:** theme search, color-bubble previews, and toggles for
  enable, match board, and board style.

## Quality control

- **Theme choice is the user's.** Every theme is offered, including
  low-contrast ones (e.g. botanical), and nothing switches automatically based
  on a theme's colors (e.g. gains stay the theme color even when they look like
  losses; the user can turn on green). The mapping only fixes text that would
  otherwise be unreadable because of how colors were mapped, not because of the
  theme: links and dim text get a contrast minimum, capped at the theme's own
  text color; panels move toward the page color only when the theme's text is
  readable on its page (4.5:1) but not on its panels, and never so far that
  panels blend into the page.
- **Build-time contrast report:** `text` vs `bg`, panels, links, and gain/loss
  colors, so mapping regressions show up. It informs tuning; it doesn't hide
  themes.
- **Screenshot check:** Playwright loads a few Lichess pages (home, game,
  analysis) with a handful of themes and saves screenshots for review.

## Milestones

1. **Scaffold:** WXT project, content script injects a hard-coded theme.
2. **Site colors:** hand-tune the mapping on 5 varied themes
   (e.g. serika_dark, a light theme, a high-saturation theme).
3. **Generator:** convert all themes and run the contrast report.
4. **Matching board.**
5. ~~**Matching pieces.**~~ Built, then dropped (see above).
6. **Popup polish** (done: search, color previews, popup drawn in the chosen theme), then publish to the Chrome Web Store and Firefox Add-ons (packages, icons, listing text and privacy policy ready; upload is the owner's step). Theme effects (Monkeytype's images and animations) are a possible later update.

## Risks and open questions

- **Lichess changes its CSS.** Rely on its variables, not deep selectors.
  The screenshot check catches breakage.
- **License:** Monkeytype is GPL-3.0. Hex values alone are arguably not
  copyrightable, but the safest choice is to license this project GPL-3.0
  and credit Monkeytype.
- **Lichess's rules:** cosmetic extensions are fine. Never add anything that
  could help with play (no engine output, no move hints).
