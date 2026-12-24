# Lichess Themes

A browser extension that brings [Monkeytype](https://monkeytype.com) themes to
[Lichess](https://lichess.org). See [PLAN.md](PLAN.md) for the design and roadmap.

**Install:** [Chrome Web Store](https://chromewebstore.google.com/detail/lichess-themes/ljfkjelnkijnghmafehiglomjbkkllik) ·
[Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/lichess-themes/)

**Status:** 1.0.0, published. All 187
Monkeytype themes, picked from a searchable popup that previews each theme's
colors (hover a theme to preview it on the page), with an optional matching
board (neutral or accent style). Pieces stay whatever set you picked on Lichess.

## Try it

```bash
npm install
npm run build
```

Then in Chrome: open `chrome://extensions`, turn on **Developer mode**, click
**Load unpacked**, and pick `.output/chrome-mv3`. Open lichess.org.

For live reloading while editing, run `npm run dev`. For Firefox, use
`npm run dev:firefox` or `npm run build:firefox`.

## Packaging for the stores

```bash
npm run zip            # .output/lichess-themes-<version>-chrome.zip
npx wxt zip -b firefox # the Firefox zip, plus a -sources.zip for AMO review
```

Bump `version` in package.json first. Icons come from `assets/icon.svg`
(`node scripts/render-icons.mjs`); the promo tile from
`node scripts/render-promo.mjs`. Listing text and privacy answers are in
`docs/store-listing.md`; the privacy policy is `PRIVACY.md`.

## Tests

```bash
npm test          # unit tests, plus every theme through the color mapping
npm run test:e2e  # builds, loads the extension in Chromium, checks colors change
npm run report    # rewrites docs/theme-report.md
```

The browser test serves a stand-in page at the lichess.org address (by
intercepting the request), so it doesn't need network access to Lichess. It
copies Lichess's theme selectors but not its full stylesheet, so it checks that
the theme is injected and wins, not how real Lichess pages look.

## How it works

- `scripts/import-themes.mjs` (`npm run import-themes`): imports themes from
  Monkeytype's source, at a pinned commit, into `src/themes.generated.ts`.
  To pick up new Monkeytype themes, update the commit in the script and rerun.
- `docs/theme-report.md`: how each theme maps (light or dark base, contrast,
  what was adjusted). Every theme is offered regardless; the report is for
  spotting mapping problems.
- `src/mapping.ts`: maps a theme's 10 colors onto Lichess's CSS variables.
  Light themes build on Lichess's light mode. Where the mapping would put text
  on a color Monkeytype doesn't (links in the accent color, text on `subAlt`
  panels), it adjusts that color just enough to stay readable, never past the
  theme's own text contrast.
- `src/board.ts`: the matching 2D board: square colors drawn as an inline SVG,
  plus highlight and coordinate colors. 3D boards are left alone.
- `entrypoints/content.ts`: injects the result into lichess.org before the page
  paints. It caches the last theme in the page's localStorage so it can apply
  it immediately, before the extension's settings finish loading.
- `entrypoints/popup/`: the theme picker.

After changing settings in the popup, open Lichess pages update right away.

## License

GPL-3.0-or-later. Theme colors come from Monkeytype, which is GPL-3.0.
