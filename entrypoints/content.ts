import { boardCss } from '../src/board';
import { isLight, toCss, toLichessVars } from '../src/mapping';
import * as settings from '../src/settings';
import { THEMES } from '../src/themes.generated';

const STYLE_ID = 'lichess-themes-style';
/** The last applied theme, cached in lichess.org's localStorage. */
const CACHE_KEY = 'lichess-themes:last';

interface Applied {
  css: string;
  /** The html class Lichess needs: 'light' or 'dark'. */
  mode: 'light' | 'dark';
}

export default defineContentScript({
  matches: ['*://lichess.org/*'],
  // Inject before Lichess paints, so the page never flashes its default colors.
  runAt: 'document_start',
  async main() {
    const html = document.documentElement;
    let current: Applied | null = null;
    let originalClass: string | null = null;

    // Lichess sets the html class to 'light', 'dark' or 'transp …', and resets
    // it at startup and when its own theme setting changes. Keep it on the
    // mode our theme needs, so Lichess's light- or dark-only styles match.
    const enforceMode = () => {
      if (current && html.className !== current.mode) {
        originalClass ??= html.className;
        html.className = current.mode;
      }
    };
    new MutationObserver(enforceMode).observe(html, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const apply = (next: Applied | null, save = true) => {
      current = next;
      let style = document.getElementById(STYLE_ID);
      if (!next) {
        style?.remove();
        if (originalClass !== null) html.className = originalClass;
        originalClass = null;
        if (save) localStorage.removeItem(CACHE_KEY);
        return;
      }
      if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        // <head> doesn't exist yet at document_start; <html> does.
        html.append(style);
      }
      style.textContent = next.css;
      enforceMode();
      if (save) localStorage.setItem(CACHE_KEY, JSON.stringify(next));
    };

    // Extension storage is async, so apply the cached theme synchronously
    // first; otherwise Lichess's default colors could flash before it loads.
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) apply(JSON.parse(cached));
    } catch {
      // Ignore a corrupt cache; the real settings load below.
    }

    // A theme the popup is previewing (the user is hovering it). Never saved.
    let previewId: string | null = null;

    const load = async () => {
      const [on, id, good, matchBoard, style] = await Promise.all([
        settings.enabled.getValue(),
        settings.themeId.getValue(),
        settings.good.getValue(),
        settings.matchBoard.getValue(),
        settings.boardStyle.getValue(),
      ]);
      const preview = previewId ? THEMES[previewId] : undefined;
      const theme = preview ?? THEMES[id] ?? THEMES[settings.themeId.fallback];
      if (!on || !theme) return apply(null);
      let css = toCss(toLichessVars(theme, { good }));
      if (matchBoard) css += boardCss(theme, style);
      apply({ css, mode: isLight(theme) ? 'light' : 'dark' }, !preview);
    };

    // The popup opens a 'preview' port to this tab. When the popup closes, the
    // port disconnects, so the saved theme always comes back.
    browser.runtime.onConnect.addListener((port) => {
      if (port.name !== 'preview') return;
      port.onMessage.addListener((msg: { id: string | null }) => {
        previewId = msg.id;
        void load();
      });
      port.onDisconnect.addListener(() => {
        previewId = null;
        void load();
      });
    });
    await load();
    settings.enabled.watch(load);
    settings.themeId.watch(load);
    settings.good.watch(load);
    settings.matchBoard.watch(load);
    settings.boardStyle.watch(load);
  },
});
