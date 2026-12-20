// Renders assets/icon.svg to the PNG sizes the browsers want (public/icon/<size>.png).
// Run: node scripts/render-icons.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = readFileSync(new URL('../assets/icon.svg', import.meta.url), 'utf8');
const browser = await chromium.launch();
for (const size of [16, 32, 48, 96, 128]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await page.screenshot({ path: `public/icon/${size}.png`, omitBackground: true });
  await page.close();
}
// Chrome Web Store listing icon: 96×96 artwork centered in 128×128 with
// transparent padding, as the store's image guidelines ask.
const store = await browser.newPage({ viewport: { width: 128, height: 128 } });
await store.setContent(`<style>*{margin:0}svg{display:block;width:96px;height:96px;margin:16px}</style>${svg}`);
await store.screenshot({ path: 'assets/store-icon-128.png', omitBackground: true });
await browser.close();
