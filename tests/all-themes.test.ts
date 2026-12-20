// Runs every imported theme through the mapping.
import { describe, expect, it } from 'vitest';
import { contrast } from '../src/color';
import {
  ACCENT_TEXT_CONTRAST,
  DIM_TEXT_CONTRAST,
  PANEL_TEXT_CONTRAST,
  panelColor,
  toLichessVars,
} from '../src/mapping';
import { THEMES } from '../src/themes.generated';

const HEX = /^#[0-9a-f]{6}$/;
const KEYS = ['bg', 'caret', 'main', 'sub', 'subAlt', 'text', 'error', 'errorExtra', 'colorfulError', 'colorfulErrorExtra'] as const;

describe.each(Object.entries(THEMES))('%s', (_name, t) => {
  it('has 10 normalized colors', () => {
    for (const k of KEYS) expect(t[k]).toMatch(HEX);
  });

  it('maps to well-formed values', () => {
    for (const [k, v] of Object.entries(toLichessVars(t))) {
      expect(k).toMatch(/^--/);
      expect(v).not.toMatch(/undefined|NaN/);
    }
  });

  it('keeps body text on panels as readable as on the page, up to 4.5', () => {
    const want = Math.min(PANEL_TEXT_CONTRAST, contrast(t.text, t.bg));
    expect(contrast(t.text, panelColor(t))).toBeGreaterThanOrEqual(want - 0.01);
  });

  it('keeps links and dim text readable, or as readable as the theme allows', () => {
    const v = toLichessVars(t);
    // A theme's own text is the ceiling: if it falls short, so may these.
    const panel = panelColor(t);
    const ceiling = Math.min(contrast(t.text, t.bg), contrast(t.text, panel));
    for (const [k, min] of [
      ['--c-link', ACCENT_TEXT_CONTRAST],
      ['--c-font-dim', DIM_TEXT_CONTRAST],
    ] as const) {
      const worst = Math.min(contrast(v[k]!, t.bg), contrast(v[k]!, panel));
      expect(worst).toBeGreaterThanOrEqual(Math.min(min, ceiling) - 0.01);
    }
  });
});
