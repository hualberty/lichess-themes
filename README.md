# Lichess Themes

A browser extension that brings [Monkeytype](https://monkeytype.com) themes to
[Lichess](https://lichess.org). See [PLAN.md](PLAN.md) for the design and roadmap.

**Status:** milestone 2. A popup switches between 6 test themes (serika dark,
serika, nord, sewing tin, 8008, botanical). Site colors only; no board or piece
matching yet.

## Try it

```bash
npm install
npm run build
```

Then in Chrome: open `chrome://extensions`, turn on **Developer mode**, click
**Load unpacked**, and pick `.output/chrome-mv3`. Open lichess.org.

For live reloading while editing, run `npm run dev`. For Firefox, use
`npm run dev:firefox` or `npm run build:firefox`.

## Tests

```bash
npm test          # unit tests for the color mapping
npm run test:e2e  # builds, loads the extension in Chromium, checks colors change
```

The browser test serves a stand-in page at the lichess.org address (by
intercepting the request), so it doesn't need network access to Lichess. It
copies Lichess's theme selectors but not its full stylesheet, so it checks that
the theme is injected and wins, not how real Lichess pages look.

## How it works

- `scripts/import-themes.mjs`: imports themes from Monkeytype's source into
  `src/themes.generated.ts`. Run it with a path to Monkeytype's
  `frontend/src/ts/constants/themes.ts` and the theme names to import (or none
  for all).
- `src/mapping.ts`: maps a theme's 10 colors onto Lichess's CSS variables.
  Accent colors used as text are darkened or lightened if they'd be hard to
  read, and light themes build on Lichess's light mode.
- `entrypoints/content.ts`: injects the result into lichess.org before the page
  paints. It caches the last theme in the page's localStorage so it can apply
  it immediately, before the extension's settings finish loading.
- `entrypoints/popup/`: the theme picker.

After changing settings in the popup, open Lichess pages update right away.

## License

GPL-3.0-or-later. Theme colors come from Monkeytype, which is GPL-3.0.
