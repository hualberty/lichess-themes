// Loads the built extension in Chromium and checks it on a page served at
// https://lichess.org/. The page is a stand-in (served locally via request
// interception) that copies Lichess's theme selectors, including its most
// specific one, html.transp.light, and one color Lichess derives with
// color-mix(), to check that derived colors follow ours.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ext = resolve('.output/chrome-mv3');
const shots = process.argv[2];

// Chromium derives an unpacked extension's ID from its path.
const extId = [...createHash('sha256').update(ext).digest('hex').slice(0, 32)]
  .map((c) => String.fromCharCode(97 + parseInt(c, 16)))
  .join('');

const pageHtml = `<!DOCTYPE html>
<html class="transp light"><head>
<style>
  :root { --c-bg-page: #161512; --c-font: #bababa; --c-primary: #3692e7;
          --c-primary-dim: color-mix(in oklab, black 15%, var(--c-primary)); }
  html.light { --c-bg-page: #f0ede8; --c-font: #4d4d4d; }
  html.transp.light { --c-bg-page: #ffffff; }
  body { background: var(--c-bg-page); color: var(--c-font); font: 20px sans-serif; padding: 2em; }
  a { color: var(--c-link, var(--c-primary)); } .dim { color: var(--c-primary-dim); }
  .ref { color: color-mix(in oklab, black 15%, #e2b714); }
</style></head>
<body><h1>Lichess stand-in</h1><p>Body text. <a href="#">A link</a>.
<span class="dim">Dim primary</span>. <span class="ref">Reference</span>.</p></body></html>`;

const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'lt-')), {
  headless: true,
  // The default headless shell can't load extensions; full Chromium can.
  channel: 'chromium',
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
await ctx.route('https://lichess.org/**', (r) =>
  r.fulfill({ contentType: 'text/html', body: pageHtml }),
);

let ok = true;
const check = (name, got, want) => {
  const pass = got === want;
  ok &&= pass;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}: ${got}${pass ? '' : ` (want ${want})`}`);
};
const read = (page) =>
  page.evaluate(() => {
    const cs = (sel) => getComputedStyle(document.querySelector(sel));
    return {
      injected: !!document.getElementById('lichess-themes-style'),
      cls: document.documentElement.className,
      bg: cs('body').backgroundColor,
      text: cs('body').color,
      link: cs('a').color,
      dim: cs('.dim').color,
      ref: cs('.ref').color,
    };
  });

const page = await ctx.newPage();
await page.goto('https://lichess.org/');

console.log('-- default theme (serika dark)');
let got = await read(page);
check('injected', got.injected, true);
check('html class', got.cls, 'dark');
check('bg', got.bg, 'rgb(50, 52, 55)');
check('text', got.text, 'rgb(209, 208, 197)');
check('link', got.link, 'rgb(226, 183, 20)');
check('derived --c-primary-dim follows theme', got.dim, got.ref);

console.log('-- switch to serika (light) in the popup');
const popup = await ctx.newPage();
await popup.goto(`chrome-extension://${extId}/popup.html`);
await popup.selectOption('#theme', 'serika');
await page.waitForFunction(() => document.documentElement.className === 'light');
got = await read(page);
check('html class', got.cls, 'light');
check('bg', got.bg, 'rgb(225, 225, 227)');
check('link darkened for contrast', got.link !== 'rgb(226, 183, 20)', true);
if (shots) await page.screenshot({ path: join(shots, 'e2e-serika.png') });

console.log('-- Lichess resets the html class');
await page.evaluate(() => (document.documentElement.className = 'transp dark'));
await page.waitForTimeout(50);
check('html class restored', (await read(page)).cls, 'light');

console.log('-- reload uses the saved theme');
await page.reload();
got = await read(page);
check('bg after reload', got.bg, 'rgb(225, 225, 227)');

console.log('-- disable in the popup');
await popup.uncheck('#enabled');
await page.waitForFunction(() => !document.getElementById('lichess-themes-style'));
got = await read(page);
check('style removed', got.injected, false);
check("Lichess's own class back", got.cls, 'transp light');
check("Lichess's own bg back", got.bg, 'rgb(255, 255, 255)');

await ctx.close();
process.exit(ok ? 0 : 1);
