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
}

// Colors from Monkeytype (GPL-3.0), https://github.com/monkeytypegame/monkeytype
export const serikaDark: MonkeytypeTheme = {
  bg: '#323437',
  caret: '#e2b714',
  main: '#e2b714',
  sub: '#646669',
  subAlt: '#2c2e31',
  text: '#d1d0c5',
  error: '#ca4754',
  errorExtra: '#7e2a33',
  colorfulError: '#ca4754',
  colorfulErrorExtra: '#7e2a33',
};
