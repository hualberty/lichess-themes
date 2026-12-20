import { colorDistance, contrast, ensureContrast, hue, luminance, mixHex } from './color';
import type { MonkeytypeTheme } from './theme';

export interface MappingOptions {
  /**
   * Lichess's green ("good"). Shown in the popup as "Green for rating gains",
   * the place it matters most, but it also covers wins, the online dot and the
   * engine toggle and progress bar. 'theme' uses the theme's main color;
   * 'lichess' keeps the green.
   */
  good: 'theme' | 'lichess';
}

export const DEFAULT_OPTIONS: MappingOptions = { good: 'theme' };

/** Lichess's own green (ui/lib/css/theme/_theme.default.scss). */
const LICHESS_GOOD = 'hsl(88 62% 37%)';

/**
 * Minimum contrast for accent-colored text (links, rating gains, streamer
 * names) against the page and panels. 3:1 is WCAG's bar for large text: a
 * compromise that keeps links readable without washing out the theme. Only
 * themes whose accent falls short (e.g. yellow on light grey) are adjusted.
 */
export const ACCENT_TEXT_CONTRAST = 3;

/**
 * Minimums for dimmed text (menus, sidebar labels) and the dimmest text
 * (placeholders, hints). Lichess's own dark theme is around 6:1 and 3.5:1.
 * Without these, themes whose `sub` color sits close to the background (e.g.
 * botanical) make menus nearly invisible. Capped at the theme's own text color.
 */
export const DIM_TEXT_CONTRAST = 4.5;
export const DIMMER_TEXT_CONTRAST = 3;

/**
 * Contrast wanted for body text on panels. Only applies to themes whose own
 * page reaches it: if a theme's text is low-contrast everywhere, that's its
 * design, and its panels are left as they are.
 */
export const PANEL_TEXT_CONTRAST = 4.5;

/**
 * How far (OKLab distance) panels must stay from the page color so boxes like
 * the lobby's time-control tiles stay visible. Serika dark's panels sit at
 * about 0.024 and are visible; themes that start closer keep their own value.
 */
export const PANEL_MIN_SEPARATION = 0.03;

/**
 * The panel color: the theme's `subAlt`, unless text is readable on the page
 * (PANEL_TEXT_CONTRAST) but not on subAlt. Monkeytype rarely puts text on
 * subAlt; e.g. tron_orange's is light grey under white text. Then the panel
 * moves toward the page color until text is readable, but stops short of
 * PANEL_MIN_SEPARATION, so panels never blend into the page.
 */
export function panelColor(t: MonkeytypeTheme): string {
  const target = PANEL_TEXT_CONTRAST;
  if (contrast(t.text, t.bg) < target) return t.subAlt;
  const floor = Math.min(PANEL_MIN_SEPARATION, colorDistance(t.subAlt, t.bg));
  let panel = t.subAlt;
  for (let step = 0; step <= 20; step++) {
    const c = mixHex(t.subAlt, t.bg, step / 20);
    if (colorDistance(c, t.bg) < floor) break;
    panel = c;
    if (contrast(t.text, c) >= target) break;
  }
  return panel;
}

/** Mix `a` with `pct`% of `b`, resolved by the browser. */
const mix = (a: string, b: string, pct: number) =>
  `color-mix(in oklab, ${a}, ${b} ${pct}%)`;

/**
 * Whether to build on Lichess's light mode. Decided by which way text goes
 * against the background, not by brightness alone: a mid-tone background with
 * light text (e.g. botanical) reads as a dark theme.
 */
export function isLight(t: MonkeytypeTheme): boolean {
  return luminance(t.bg) > luminance(t.text);
}

/**
 * Lichess CSS variables (ui/lib/css/theme/_theme.default.scss and
 * _theme.light.scss in lichess-org/lila) set from a Monkeytype theme. Variables
 * that Lichess derives from these with color-mix() follow automatically; ones
 * built from fixed lightness values are set here explicitly.
 */
export function toLichessVars(
  t: MonkeytypeTheme,
  opts: MappingOptions = DEFAULT_OPTIONS,
): Record<string, string> {
  const panel = panelColor(t);
  const accentText = (c: string) =>
    ensureContrast(c, [t.bg, panel], t.text, ACCENT_TEXT_CONTRAST);
  const readable = (c: string, min: number) => ensureContrast(c, [t.bg, panel], t.text, min);
  const main = accentText(t.main);
  const dim = readable(mixHex(t.text, t.sub, 0.5), DIM_TEXT_CONTRAST);
  const dimmer = readable(t.sub, DIMMER_TEXT_CONTRAST);
  const good = opts.good === 'theme' ? main : LICHESS_GOOD;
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
    '--c-font-dim': dim,
    '--c-font-page': dim,
    '--c-font-dimmer': dimmer,
    '--c-shade': t.sub,

    // Borders
    '--c-border': mix(panel, t.sub, 40),
    '--c-border-page': mix(panel, t.sub, 30),
    '--c-border-light': t.sub,

    // Accents. --c-primary also fills buttons, so it keeps the theme's exact
    // color; links and other accent text get the readable version. Text on
    // accent-colored buttons uses the page background, as Monkeytype does.
    '--c-primary': t.main,
    '--c-link': main,
    '--c-link-dim': main,
    '--c-link-clear': main,
    '--c-brag': main,
    '--c-accent': t.caret,
    '--c-over': t.bg,
    '--c-bad': accentText(t.error),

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
