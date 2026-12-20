import { describe, expect, it } from 'vitest';
import { contrast, ensureContrast, hue, looksAlike } from '../src/color';
import {
  ACCENT_TEXT_CONTRAST,
  DIM_TEXT_CONTRAST,
  isLight, ROOT_SELECTOR, toCss, toLichessVars } from '../src/mapping';
import { THEMES } from '../src/themes.generated';

const serikaDark = THEMES.serika_dark!;

describe('hue', () => {
  it('handles primaries and greys', () => {
    expect(hue('#ff0000')).toBe(0);
    expect(hue('#00ff00')).toBe(120);
    expect(hue('#0000ff')).toBe(240);
    expect(hue('#808080')).toBe(0);
    expect(hue('#ff00ff')).toBe(300);
  });
});

describe('toLichessVars', () => {
  const vars = toLichessVars(serikaDark);

  it('maps the core colors', () => {
    expect(vars['--c-bg-page']).toBe(serikaDark.bg);
    expect(vars['--c-bg']).toBe(serikaDark.subAlt);
    expect(vars['--c-font']).toBe(serikaDark.text);
    expect(vars['--c-primary']).toBe(serikaDark.main);
  });

  it('keeps accent text readable against the page and panels', () => {
    for (const k of ['--c-link', '--c-bad', '--c-good']) {
      for (const bg of [serikaDark.bg, serikaDark.subAlt]) {
        expect(contrast(vars[k]!, bg)).toBeGreaterThanOrEqual(ACCENT_TEXT_CONTRAST);
      }
    }
  });

  it('darkens yellow links on a light theme but keeps the button color', () => {
    const serika = THEMES.serika!;
    const v = toLichessVars(serika);
    expect(v['--c-primary']).toBe(serika.main);
    expect(v['--c-link']).not.toBe(serika.main);
    expect(contrast(v['--c-link']!, serika.bg)).toBeGreaterThanOrEqual(ACCENT_TEXT_CONTRAST);
  });

  it("uses the theme's main color for Lichess's green by default", () => {
    expect(vars['--c-good']).toBe(serikaDark.main);
    expect(vars['--c-secondary']).toBe(serikaDark.main);
  });

  it("can keep Lichess's green", () => {
    const v = toLichessVars(serikaDark, { good: 'lichess' });
    expect(v['--c-good']).toBe('hsl(88 62% 37%)');
    expect(v['--c-secondary']).toBe('hsl(88 62% 37%)');
  });

  it('keeps good-move annotations green either way', () => {
    expect(vars['--c-good-move']).toBe('hsl(88 62% 37%)');
  });

  it('only sets custom properties', () => {
    for (const k of Object.keys(vars)) expect(k).toMatch(/^--/);
  });
});

describe('dim text', () => {
  it('stays readable when sub is close to the background (botanical)', () => {
    const b = THEMES.botanical!;
    const v = toLichessVars(b);
    // Botanical's own text is only ~2.6:1, so the floor can't be reached;
    // dim text should then match the text color rather than fade further.
    expect(contrast(v['--c-font-dim']!, b.bg)).toBeGreaterThanOrEqual(contrast(b.text, b.bg) - 0.01);
  });

  it('is left dimmed when there is room (serika dark)', () => {
    const t = THEMES.serika_dark!;
    const v = toLichessVars(t);
    expect(v['--c-font-dim']).not.toBe(t.text);
    expect(contrast(v['--c-font-dim']!, t.subAlt)).toBeGreaterThanOrEqual(DIM_TEXT_CONTRAST);
  });
});

describe('isLight', () => {
  it('follows which way text goes against the background', () => {
    expect(isLight(THEMES.serika!)).toBe(true);
    expect(isLight(THEMES.serika_dark!)).toBe(false);
    // Mid-tone background with light text reads as dark.
    expect(isLight(THEMES.botanical!)).toBe(false);
  });
});

describe('ensureContrast', () => {
  it('leaves colors that already pass alone', () => {
    expect(ensureContrast('#ffffff', ['#000000'], '#ffffff', 3)).toBe('#ffffff');
  });
  it('moves a failing color toward the target just enough', () => {
    const c = ensureContrast('#e2b714', ['#e1e1e3'], '#323437', 3);
    expect(contrast(c, '#e1e1e3')).toBeGreaterThanOrEqual(3);
    expect(c).not.toBe('#323437');
  });
});

describe('looksAlike', () => {
  // Checked by eye on real Lichess screenshots.
  it('flags pink vs red (8008) and gold vs orange-brown (sewing tin)', () => {
    expect(looksAlike('#f44c7f', '#dd5859')).toBe(true);
    expect(looksAlike('#f2ce83', '#c6915e')).toBe(true);
  });
  it('passes yellow vs red (serika dark), dark gold vs red (serika), blue vs red (nord)', () => {
    expect(looksAlike('#e2b714', '#cb5c65')).toBe(false);
    expect(looksAlike('#816f27', '#da3333')).toBe(false);
    expect(looksAlike('#88c0d0', '#bf616a')).toBe(false);
  });
  it('passes white vs red, flags identical colors', () => {
    expect(looksAlike('#ffffff', '#da3333')).toBe(false);
    expect(looksAlike('#eaf1f3', '#eaf1f3')).toBe(true);
  });
});

describe('toCss', () => {
  it('wraps the variables in the high-specificity root selector', () => {
    const css = toCss({ '--c-font': '#fff' });
    expect(css).toBe(`${ROOT_SELECTOR} {\n  --c-font: #fff;\n}\n`);
  });
});
