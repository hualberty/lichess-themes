import type { MonkeytypeTheme } from './theme';

export interface MappingOptions {
  /**
   * Lichess's green ("good": rating gains, the engine toggle and progress bar,
   * wins). 'theme' uses the theme's main color; 'lichess' keeps the green.
   */
  good: 'theme' | 'lichess';
}

export const DEFAULT_OPTIONS: MappingOptions = { good: 'theme' };

/** Lichess's own green (ui/lib/css/theme/_theme.default.scss). */
const LICHESS_GOOD = 'hsl(88 62% 37%)';

/** Mix `a` with `pct`% of `b`, resolved by the browser. */
const mix = (a: string, b: string, pct: number) =>
  `color-mix(in oklab, ${a}, ${b} ${pct}%)`;

/** Hue in degrees of a #rrggbb color. */
export function hue(hex: string): number {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h =
    max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
}

/**
 * Lichess CSS variables (ui/lib/css/theme/_theme.default.scss in lichess-org/lila)
 * set from a Monkeytype theme. Variables that Lichess derives from these with
 * color-mix() follow automatically; ones built from fixed lightness values are
 * set here explicitly.
 */
export function toLichessVars(
  t: MonkeytypeTheme,
  opts: MappingOptions = DEFAULT_OPTIONS,
): Record<string, string> {
  const panel = t.subAlt;
  const good = opts.good === 'theme' ? t.main : LICHESS_GOOD;
  return {
    '---site-hue': `${hue(t.bg)}deg`,

    // Backgrounds
    '--c-bg-page': t.bg,
    '--c-body-gradient': t.bg,
    '--c-bg': panel,
    '--c-bg-box': panel,
    '--c-bg-high': panel,
    '--c-bg-opaque': panel,
    '--c-bg-popup': panel,
    '--c-page-input': panel,
    '--c-bg-input': t.bg,
    '--c-bg-mid': mix(panel, t.text, 5),
    '--c-bg-low': mix(panel, t.text, 12),
    '--c-bg-header-dropdown': mix(panel, t.text, 5),
    '--c-bg-zebra': mix(panel, t.text, 4),
    '--c-bg-zebra2': mix(panel, t.text, 9),
    '--c-bg-variation': mix(panel, t.text, 3),
    '--c-metal-top': mix(panel, t.text, 10),
    '--c-metal-bottom': mix(panel, t.text, 6),
    '--c-metal-top-hover': mix(panel, t.text, 14),
    '--c-metal-bottom-hover': mix(panel, t.text, 10),

    // Text
    '--c-font': t.text,
    '--c-header-dropdown': t.text,
    '--c-font-clear': t.text,
    '--c-font-clearer': t.text,
    '--c-font-dim': mix(t.text, t.sub, 50),
    '--c-font-page': mix(t.text, t.sub, 50),
    '--c-font-dimmer': t.sub,
    '--c-shade': t.sub,

    // Borders
    '--c-border': mix(panel, t.sub, 40),
    '--c-border-page': mix(panel, t.sub, 30),
    '--c-border-light': t.sub,

    // Accents. Text on accent-colored buttons uses the page background,
    // as Monkeytype does.
    '--c-primary': t.main,
    '--c-brag': t.main,
    '--c-accent': t.caret,
    '--c-over': t.bg,
    '--c-bad': t.error,

    // "Good" colors. --c-good-move marks good moves in analysis; it normally
    // follows --c-good, but it stays green so it can't be confused with the
    // yellow-orange used for mistakes.
    '--c-good': good,
    '--c-secondary': good,
    '--c-good-move': LICHESS_GOOD,
  };
}

/**
 * Lichess's most specific theme selector is `html.transp.light` (0,2,1).
 * `html:root:root:root` (0,3,1) wins regardless of stylesheet order.
 */
export const ROOT_SELECTOR = 'html:root:root:root';

export function toCss(vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${ROOT_SELECTOR} {\n${body}\n}\n`;
}
