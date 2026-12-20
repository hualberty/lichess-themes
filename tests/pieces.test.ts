import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pieceColors, piecesCss, recolor } from '../src/pieces';
import { THEMES } from '../src/themes.generated';

const DIR = 'assets/pieces/cburnett';
const files = readdirSync(DIR).filter((f) => f.endsWith('.svg'));
const c = pieceColors(THEMES.serika_dark!, 'theme');

describe.each(files)('%s', (file) => {
  const svg = readFileSync(`${DIR}/${file}`, 'utf8');
  const out = recolor(svg, file[0] as 'w' | 'b', c);

  it('leaves none of the original colors', () => {
    expect(out).not.toMatch(/"#(fff|000|ececec)"/);
  });

  it('uses only the theme colors for its side', () => {
    const used = new Set(out.match(/#[0-9a-f]{6}/g));
    const allowed = file[0] === 'w' ? Object.values(c.white) : Object.values(c.black);
    for (const color of used) expect(allowed).toContain(color);
  });

  it('fills the body with the body color', () => {
    const body = file[0] === 'w' ? c.white.body : c.black.body;
    expect(out).toContain(`fill="${body}"`);
  });
});

describe('piecesCss', () => {
  it('has a rule for all 12 pieces, 2D only', () => {
    const css = piecesCss(THEMES.serika_dark!, 'theme');
    expect(css.match(/background-image/g)).toHaveLength(12);
    expect(css).not.toContain('.is3d');
  });
});
