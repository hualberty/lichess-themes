// Loads the built extension in Chromium and checks that it recolors a page
// served at https://lichess.org/. The page is a stand-in (served locally via
// request interception) that copies Lichess's theme selectors, including its
// most specific one, html.transp.light, and one color Lichess derives with
// color-mix(), to check that derived colors follow ours.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ext = resolve('.output/chrome-mv3');
const shots = process.argv[2];

const page_html = `<!DOCTYPE html>
<html class="light transp"><head>
<style>
  :root { --c-bg-page: #161512; --c-font: #bababa; --c-primary: #3692e7;
          --c-primary-dim: color-mix(in oklab, black 15%, var(--c-primary)); }
  html.light { --c-bg-page: #f0ede8; --c-font: #4d4d4d; }
  html.transp.light { --c-bg-page: #ffffff; }
  body { background: var(--c-bg-page); color: var(--c-font); font: 20px sans-serif; padding: 2em; }
  a { color: var(--c-primary); } .dim { color: var(--c-primary-dim); }
  .ref { color: color-mix(in oklab, black 15%, #e2b714); }
</style></head>
<body><h1>Lichess stand-in</h1><p>Body text. <a href="#">A link</a>. <span class="dim">Dim primary</span>. <span class="ref">Reference</span>.</p></body></html>`;

const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'lt-')), {
  headless: true,
  // The default headless shell can't load extensions; full Chromium can.
  channel: 'chromium',
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
await ctx.route('https://lichess.org/**', (r) =>
  r.fulfill({ contentType: 'text/html', body: page_html }),
);
const page = await ctx.newPage();
await page.goto('https://lichess.org/');

const got = await page.evaluate(() => {
  const cs = (el) => getComputedStyle(el);
  return {
    injected: !!document.getElementById('lichess-themes-style'),
    bg: cs(document.body).backgroundColor,
    text: cs(document.body).color,
    link: cs(document.querySelector('a')).color,
    dim: cs(document.querySelector('.dim')).color,
    ref: cs(document.querySelector('.ref')).color,
  };
});
if (shots) await page.screenshot({ path: join(shots, 'e2e.png') });
await ctx.close();

// serika_dark: bg #323437, text #d1d0c5, main #e2b714
const want = {
  injected: true,
  bg: 'rgb(50, 52, 55)',
  text: 'rgb(209, 208, 197)',
  link: 'rgb(226, 183, 20)',
};
let ok = true;
for (const [k, v] of Object.entries(want)) {
  const pass = got[k] === v;
  ok &&= pass;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${k}: ${got[k]}${pass ? '' : ` (want ${v})`}`);
}
// Lichess's derived color must be computed from our primary, not its own.
const derivedOk = got.dim === got.ref;
ok &&= derivedOk;
console.log(`${derivedOk ? 'PASS' : 'FAIL'} derived --c-primary-dim follows theme: ${got.dim}`);
process.exit(ok ? 0 : 1);
