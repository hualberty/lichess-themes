// Prints how each theme maps (not an assertion test): light/dark base, and
// whether accent text was adjusted for contrast.
import { it } from 'vitest';
import { contrast } from '../src/color';
import { isLight, toLichessVars } from '../src/mapping';
import { THEMES } from '../src/themes.generated';

it.skipIf(!process.env.REPORT)('report', () => {
  for (const [name, t] of Object.entries(THEMES)) {
    const v = toLichessVars(t);
    console.log(
      name.padEnd(12),
      isLight(t) ? 'light' : 'dark ',
      `text/bg ${contrast(t.text, t.bg).toFixed(1)}`,
      `main/bg ${contrast(t.main, t.bg).toFixed(1)}`,
      `link ${v['--c-link']}${v['--c-link'] !== t.main ? ' (adjusted from ' + t.main + ')' : ''}`,
    );
  }
});
