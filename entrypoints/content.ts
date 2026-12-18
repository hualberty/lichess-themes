import { toCss, toLichessVars } from '../src/mapping';
import { serikaDark } from '../src/theme';

export const STYLE_ID = 'lichess-themes-style';

export default defineContentScript({
  matches: ['*://lichess.org/*'],
  // Inject before Lichess paints, so the page never flashes its default colors.
  runAt: 'document_start',
  main() {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = toCss(toLichessVars(serikaDark));
    // <head> doesn't exist yet at document_start; <html> does.
    document.documentElement.append(style);
  },
});
