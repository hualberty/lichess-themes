/** A theme in Monkeytype's format (frontend/src/ts/constants/themes.ts). */
export interface MonkeytypeTheme {
  bg: string;
  caret: string;
  main: string;
  sub: string;
  subAlt: string;
  text: string;
  error: string;
  errorExtra: string;
  colorfulError: string;
  colorfulErrorExtra: string;
  /** Monkeytype adds custom CSS (images, gradients) that we don't reproduce. */
  hasCss?: boolean;
}
