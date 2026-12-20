import { luminance } from './color';
import type { MonkeytypeTheme } from './theme';
import bB from '../assets/pieces/cburnett/bB.svg?raw';
import bK from '../assets/pieces/cburnett/bK.svg?raw';
import bN from '../assets/pieces/cburnett/bN.svg?raw';
import bP from '../assets/pieces/cburnett/bP.svg?raw';
import bQ from '../assets/pieces/cburnett/bQ.svg?raw';
import bR from '../assets/pieces/cburnett/bR.svg?raw';
import wB from '../assets/pieces/cburnett/wB.svg?raw';
import wK from '../assets/pieces/cburnett/wK.svg?raw';
import wN from '../assets/pieces/cburnett/wN.svg?raw';
import wP from '../assets/pieces/cburnett/wP.svg?raw';
import wQ from '../assets/pieces/cburnett/wQ.svg?raw';
import wR from '../assets/pieces/cburnett/wR.svg?raw';

const ROLES = { pawn: 'P', knight: 'N', bishop: 'B', rook: 'R', queen: 'Q', king: 'K' } as const;
const SVG: Record<string, string> = { bB, bK, bN, bP, bQ, bR, wB, wK, wN, wP, wQ, wR };

/**
 * 'theme': white pieces in the theme's lighter color (text on dark themes, the
 * background on light ones), black pieces in its darker color. 'accent': black
 * pieces in the theme's accent color instead. Each side is outlined in the
 * other side's color, so pieces stand out on both square colors.
 */
export type PieceStyle = 'theme' | 'accent';

export interface PieceColors {
  white: { body: string; line: string };
  black: { body: string; line: string; detail: string };
}

export function pieceColors(t: MonkeytypeTheme, style: PieceStyle): PieceColors {
  const [lightEnd, darkEnd] =
    luminance(t.text) >= luminance(t.bg) ? [t.text, t.bg] : [t.bg, t.text];
  return {
    white: { body: lightEnd, line: darkEnd },
    black:
      style === 'accent'
        ? { body: t.main, line: darkEnd, detail: lightEnd }
        : { body: darkEnd, line: lightEnd, detail: lightEnd },
  };
}

/**
 * Recolor a cburnett piece, by attribute (the same color plays different roles):
 * - White: body is fill="#fff"; outline is stroke="#000"; small details such
 *   as the knight's eye are fill="#000" and take the outline color.
 * - Black: body is fill="#000" or no fill at all (SVG's default is black), so
 *   the root gets a fill too; outline is stroke="#000"; detail lines are
 *   #ececec.
 */
export function recolor(svg: string, color: 'w' | 'b', c: PieceColors): string {
  if (color === 'w') {
    return svg
      .replaceAll('fill="#fff"', `fill="${c.white.body}"`)
      .replaceAll('fill="#000"', `fill="${c.white.line}"`)
      .replaceAll('stroke="#000"', `stroke="${c.white.line}"`);
  }
  return svg
    .replace('<svg ', `<svg fill="${c.black.body}" `)
    .replaceAll('fill="#000"', `fill="${c.black.body}"`)
    .replaceAll('stroke="#000"', `stroke="${c.black.line}"`)
    .replaceAll('"#ececec"', `"${c.black.detail}"`);
}

const dataUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** A recolored piece image as a data URI, e.g. pieceUri('w', 'N', colors). */
export function pieceUri(color: 'w' | 'b', role: string, c: PieceColors): string {
  return dataUri(recolor(SVG[color + role]!, color, c));
}

/**
 * CSS for themed 2D pieces. Lichess sets each piece image as a variable on
 * <body> (inline style), used by `.is2d .pawn.white { background-image: … }`
 * (ui/lib/css/theme/_pieces.scss in lichess-org/lila). These rules outrank that
 * one instead of fighting the inline variables. 3D pieces are left alone.
 */
export function piecesCss(t: MonkeytypeTheme, style: PieceStyle): string {
  const c = pieceColors(t, style);
  let css = '';
  for (const [name, role] of Object.entries(ROLES)) {
    for (const [side, color] of [['white', 'w'], ['black', 'b']] as const) {
      css += `body .is2d.is2d .${name}.${side} { background-image: url("${pieceUri(color, role, c)}"); }\n`;
    }
  }
  return css;
}
