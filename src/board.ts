import { luminance, mixHex } from './color';
import type { MonkeytypeTheme } from './theme';

/**
 * 'neutral': both square colors are mixes of the theme's background and text,
 * and highlights use the accent. 'accent': dark squares take the accent color,
 * so highlights use the text color instead (the accent would vanish on them).
 */
export type BoardStyle = 'neutral' | 'accent';

export interface BoardColors {
  light: string;
  dark: string;
  /** Last move, selected square and move dots. */
  highlight: string;
  check: string;
}

/** Lighter color first. */
const lightDark = (a: string, b: string): [string, string] =>
  luminance(a) >= luminance(b) ? [a, b] : [b, a];

export function boardColors(t: MonkeytypeTheme, style: BoardStyle): BoardColors {
  const [light, dark] =
    style === 'accent'
      ? lightDark(mixHex(t.bg, t.text, 0.6), mixHex(t.bg, t.main, 0.55))
      : lightDark(mixHex(t.bg, t.text, 0.55), mixHex(t.bg, t.text, 0.25));
  return {
    light,
    dark,
    highlight: style === 'accent' ? t.text : t.main,
    check: t.error,
  };
}

/** An 8×8 board as an SVG data URI; a8 (top left) is a light square. */
export function boardSvg(light: string, dark: string): string {
  let rects = '';
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++)
      if ((r + f) % 2 === 1) rects += `<rect x="${f}" y="${r}" width="1" height="1"/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">` +
    `<rect width="8" height="8" fill="${light}"/><g fill="${dark}">${rects}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const alpha = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

/**
 * CSS for a themed 2D board (ui/lib/css/theme/board/ in lichess-org/lila).
 * Lichess's most specific board rule is the horsey board's
 * `body[data-board='horsey'] .is2d square.last-move:not(.move-dest)` (0,4,2).
 * The `B` prefix below is (0,3,1); with `cg-board square` and a square class
 * every rule here reaches at least (0,4,3), so they win without !important.
 * 3D boards (.is3d) are left alone. Premove colors stay Lichess's.
 */
export function boardCss(t: MonkeytypeTheme, style: BoardStyle): string {
  const c = boardColors(t, style);
  const B = 'body[data-board] .is2d.is2d';
  const hl = c.highlight;
  return `${B} cg-board::before {
  background-image: url("${boardSvg(c.light, c.dark)}");
}
${B} coords {
  ---cg-ccw: ${c.light};
  ---cg-ccb: ${c.dark};
  ---cg-cs: none;
}
${B} cg-board square.last-move {
  background-color: ${alpha(hl, 45)};
}
${B} cg-board square.selected {
  background-color: ${alpha(hl, 65)};
}
${B} cg-board square:is(.last-move, .selected):not(.move-dest) {
  background-image: none;
}
${B} cg-board square.move-dest {
  background: radial-gradient(${alpha(hl, 65)} 19%, transparent 20%);
}
${B} cg-board square.oc.move-dest {
  background: radial-gradient(transparent 0%, transparent 79%, ${alpha(hl, 45)} 80%);
}
@media (hover: hover) {
  ${B} cg-board square.move-dest:is(:hover, .hover) {
    background: ${alpha(hl, 35)};
  }
}
${B} cg-board square.check {
  background: radial-gradient(ellipse at center, ${c.check} 0%, ${alpha(c.check, 90)} 25%, transparent 89%);
}
`;
}
