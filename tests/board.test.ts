import { describe, expect, it } from 'vitest';
import { boardColors, boardCss, boardSvg } from '../src/board';
import { luminance } from '../src/color';
import { THEMES } from '../src/themes.generated';

describe('boardColors', () => {
  it('puts the lighter color on light squares, for dark and light themes', () => {
    for (const name of ['serika_dark', 'serika', 'nord_light', 'botanical']) {
      for (const style of ['neutral', 'accent'] as const) {
        const c = boardColors(THEMES[name]!, style);
        expect(luminance(c.light)).toBeGreaterThanOrEqual(luminance(c.dark));
      }
    }
  });

  it('highlights with the accent on neutral boards, and with text on accent boards', () => {
    const t = THEMES.serika_dark!;
    expect(boardColors(t, 'neutral').highlight).toBe(t.main);
    expect(boardColors(t, 'accent').highlight).toBe(t.text);
  });
});

describe('boardSvg', () => {
  it('draws 32 dark squares, with a8 light', () => {
    const svg = decodeURIComponent(boardSvg('#ffffff', '#000000').split(',')[1]!);
    expect(svg.match(/<rect x=/g)).toHaveLength(32);
    expect(svg).not.toContain('<rect x="0" y="0"');
    expect(svg).toContain('<rect x="1" y="0"');
  });
});

describe('boardCss', () => {
  it('only targets 2D boards', () => {
    const css = boardCss(THEMES.serika_dark!, 'neutral');
    expect(css).toContain('.is2d');
    expect(css).not.toContain('.is3d');
  });
});
