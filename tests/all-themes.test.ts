// Runs every imported theme through the mapping.
import { describe, expect, it } from 'vitest';
import { colorDistance, contrast } from '../src/color';
import {
  ACCENT_TEXT_CONTRAST,
  DIM_TEXT_CONTRAST,
  PANEL_MIN_SEPARATION,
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

  it('keeps panels visible against the page', () => {
    const floor = Math.min(PANEL_MIN_SEPARATION, colorDistance(t.subAlt, t.bg));
    expect(colorDistance(panelColor(t), t.bg)).toBeGreaterThanOrEqual(floor - 1e-9);
  });

  it('leaves panels alone when the theme itself is low-contrast', () => {
    if (contrast(t.text, t.bg) < PANEL_TEXT_CONTRAST) expect(panelColor(t)).toBe(t.subAlt);
  });

  it('makes body text on panels readable when the page is, unless that would hide the panels', () => {
    const panel = panelColor(t);
    if (contrast(t.text, t.bg) < PANEL_TEXT_CONTRAST) return;
    const reached = contrast(t.text, panel) >= PANEL_TEXT_CONTRAST - 0.01;
    // Stopped by the separation floor: one more step would cross it.
    const stoppedAtFloor = colorDistance(panel, t.bg) < PANEL_MIN_SEPARATION + 0.03;
    expect(reached || stoppedAtFloor || panel === t.subAlt).toBe(true);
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
