# Lichess Themes

A browser extension that brings [Monkeytype](https://monkeytype.com) themes to
[Lichess](https://lichess.org). See [PLAN.md](PLAN.md) for the design and roadmap.

**Status:** milestone 1. The extension applies one hard-coded theme (serika dark)
to Lichess's site colors. No popup, board or piece matching yet.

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

- `src/theme.ts`: themes in Monkeytype's format (10 named colors).
- `src/mapping.ts`: maps those colors onto Lichess's CSS variables.
- `entrypoints/content.ts`: injects the result into lichess.org before the page
  paints, so there's no flash of the default colors.

## License

GPL-3.0-or-later. Theme colors come from Monkeytype, which is GPL-3.0.
