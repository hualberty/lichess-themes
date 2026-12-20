/** Small color helpers. Colors are #rrggbb strings. */

type RGB = [number, number, number];

export function parseHex(hex: string): RGB {
  const n = parseInt(hex.slice(1, 7), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

export function toHex([r, g, b]: RGB): string {
  return '#' + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
}

/** Mix `a` with `t` (0–1) of `b`, in sRGB. */
export function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = parseHex(a);
  const [r2, g2, b2] = parseHex(b);
  return toHex([r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t]);
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = parseHex(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * `fg` if it reaches `min` contrast against every color in `bgs`; otherwise
 * `fg` mixed toward `toward` just far enough to reach it (or `toward` itself
 * if nothing short of it does).
 */
export function ensureContrast(fg: string, bgs: string[], toward: string, min: number): string {
  const ok = (c: string) => bgs.every((bg) => contrast(c, bg) >= min);
  for (let t = 0; t <= 1; t += 0.05) {
    const c = mixHex(fg, toward, t);
    if (ok(c)) return c;
  }
  return toward;
}

/** Hue in degrees. */
export function hue(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => c / 255) as RGB;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h =
    max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
}

/** OKLab coordinates (Björn Ottosson's formulas). */
export function oklab(hex: string): [number, number, number] {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = parseHex(hex).map(lin) as RGB;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Perceptual difference between two colors (distance in OKLab; 0 = same). */
export function colorDistance(a: string, b: string): number {
  const [l1, a1, b1] = oklab(a);
  const [l2, a2, b2] = oklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

/**
 * Whether two colors could be mistaken for each other at a glance: nearly the
 * same overall, or both clearly colored with hues within 40°. Grey or white
 * against a color doesn't count, since the colorfulness itself tells them apart.
 */
export function looksAlike(a: string, b: string): boolean {
  if (colorDistance(a, b) < 0.1) return true;
  const [, a1, b1] = oklab(a);
  const [, a2, b2] = oklab(b);
  const chromatic = (x: number, y: number) => Math.hypot(x, y) > 0.05;
  if (!chromatic(a1, b1) || !chromatic(a2, b2)) return false;
  const gap = Math.abs(Math.atan2(b1, a1) - Math.atan2(b2, a2)) * (180 / Math.PI);
  return Math.min(gap, 360 - gap) < 40;
}
