import { describe, expect, it } from 'vitest';
import { hue, ROOT_SELECTOR, toCss, toLichessVars } from '../src/mapping';
import { serikaDark } from '../src/theme';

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
    expect(vars['--c-bad']).toBe(serikaDark.error);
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

describe('toCss', () => {
  it('wraps the variables in the high-specificity root selector', () => {
    const css = toCss({ '--c-font': '#fff' });
    expect(css).toBe(`${ROOT_SELECTOR} {\n  --c-font: #fff;\n}\n`);
  });
});
