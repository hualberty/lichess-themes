// Renders the Chrome Web Store small promo tile (assets/promo-440x280.png).
// Run: node scripts/render-promo.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = readFileSync(new URL('../assets/icon.svg', import.meta.url), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 440, height: 280 } });
await page.setContent(`<style>
  * { margin: 0 }
  body { width: 440px; height: 280px; background: #323437; display: flex; align-items: center;
         justify-content: center; gap: 22px; font-family: 'Roboto Mono', 'DejaVu Sans Mono', monospace; }
  svg { width: 96px; height: 96px }
  h1 { color: #d1d0c5; font-size: 30px; font-weight: 600 }
  p { color: #e2b714; font-size: 15px; margin-top: 6px }
</style>${svg}<div><h1>Lichess Themes</h1><p>Monkeytype colors for Lichess</p></div>`);
await page.screenshot({ path: 'assets/promo-440x280.png' });
await browser.close();
