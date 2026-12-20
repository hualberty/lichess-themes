import { toLichessVars } from '../../src/mapping';
import * as settings from '../../src/settings';
import type { MonkeytypeTheme } from '../../src/theme';
import { THEMES } from '../../src/themes.generated';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = $<HTMLInputElement>('enabled');
const search = $<HTMLInputElement>('search');
const list = $<HTMLDivElement>('themes');
const cssNote = $<HTMLParagraphElement>('css-note');
const matchBoard = $<HTMLInputElement>('match-board');
const boardStyle = $<HTMLSelectElement>('board-style');
const greenGains = $<HTMLInputElement>('green-gains');

const label = (id: string) => id.replaceAll('_', ' ');
const ids = Object.keys(THEMES).sort((a, b) => a.localeCompare(b));
let selected = '';
search.placeholder = `Search ${ids.length} themes`;

/** Paint the popup in the selected theme, using the same readable colors as on Lichess. */
function paintPopup(t: MonkeytypeTheme) {
  const v = toLichessVars(t);
  const root = document.documentElement.style;
  root.setProperty('--page', v['--c-bg-page']!);
  root.setProperty('--panel', v['--c-bg']!);
  root.setProperty('--text', v['--c-font']!);
  root.setProperty('--dim', v['--c-font-dim']!);
  root.setProperty('--accent', v['--c-link']!);
  root.setProperty('--border', t.sub);
}

// One row per theme, drawn in that theme's colors, with Monkeytype-style dots.
const rows = new Map<string, HTMLButtonElement>();
for (const id of ids) {
  const t = THEMES[id]!;
  const row = document.createElement('button');
  row.className = 'theme';
  row.type = 'button';
  row.role = 'option';
  row.dataset.theme = id;
  row.style.background = t.bg;
  row.style.color = t.text;
  const name = document.createElement('span');
  name.textContent = label(id);
  const dots = document.createElement('span');
  dots.className = 'dots';
  dots.setAttribute('aria-hidden', 'true');
  for (const c of [t.main, t.sub, t.text]) {
    const dot = document.createElement('span');
    dot.style.background = c;
    dots.append(dot);
  }
  row.append(name, dots);
  row.addEventListener('click', () => select(id));
  rows.set(id, row);
  list.append(row);
}
const empty = document.createElement('p');
empty.className = 'empty';
empty.textContent = 'No matching themes';
empty.hidden = true;
list.append(empty);

function select(id: string) {
  rows.get(selected)?.setAttribute('aria-selected', 'false');
  selected = id;
  rows.get(id)?.setAttribute('aria-selected', 'true');
  cssNote.hidden = !THEMES[id]?.hasCss;
  paintPopup(THEMES[id]!);
  void settings.themeId.setValue(id);
  clearTimeout(hoverTimer);
  previewing = id; // the page will show it anyway once the setting saves
}

// Hover preview: show a theme on the current Lichess tab without saving it.
// The tab is looked up on first use, so it's the one you're looking at.
let port: Browser.runtime.Port | null | undefined;
let previewing: string | null = null;
async function preview(id: string | null) {
  if (id === previewing) return;
  previewing = id;
  if (port === undefined) {
    port = null;
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (tab?.id !== undefined) {
      try {
        port = browser.tabs.connect(tab.id, { name: 'preview' });
        // Not a Lichess tab: nothing is listening, so the port just closes.
        port.onDisconnect.addListener(() => (port = null));
      } catch {
        port = null;
      }
    }
  }
  port?.postMessage({ id: previewing });
}
// Wait until the mouse rests on a row, so sweeping across the list doesn't
// flash every theme it passes. Leaving the list restores the saved theme at once.
const PREVIEW_DELAY_MS = 400;
let hoverTimer: ReturnType<typeof setTimeout> | undefined;
list.addEventListener('mouseover', (e) => {
  const row = (e.target as HTMLElement).closest<HTMLElement>('.theme');
  if (!row) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => void preview(row.dataset.theme!), PREVIEW_DELAY_MS);
});
list.addEventListener('mouseleave', () => {
  clearTimeout(hoverTimer);
  void preview(null);
});

const visibleRows = () => [...rows.values()].filter((r) => !r.hidden);

// Search filters by name; spaces and underscores are interchangeable.
search.addEventListener('input', () => {
  const q = search.value.trim().toLowerCase().replaceAll('_', ' ');
  for (const [id, row] of rows) row.hidden = !label(id).includes(q);
  empty.hidden = visibleRows().length > 0;
});

// Keyboard: Enter in the search picks the first match; arrows move through rows.
search.addEventListener('keydown', (e) => {
  const first = visibleRows()[0];
  if (e.key === 'Enter' && first) select(first.dataset.theme!);
  if (e.key === 'ArrowDown' && first) {
    e.preventDefault();
    first.focus();
  }
});
list.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const visible = visibleRows();
  const i = visible.indexOf(document.activeElement as HTMLButtonElement);
  const next = visible[i + (e.key === 'ArrowDown' ? 1 : -1)];
  if (next) next.focus();
  else if (e.key === 'ArrowUp') search.focus();
});

const [on, id, good, match, style] = await Promise.all([
  settings.enabled.getValue(),
  settings.themeId.getValue(),
  settings.good.getValue(),
  settings.matchBoard.getValue(),
  settings.boardStyle.getValue(),
]);
enabled.checked = on;
for (const row of rows.values()) row.setAttribute('aria-selected', 'false');
selected = THEMES[id] ? id : settings.themeId.fallback;
rows.get(selected)!.setAttribute('aria-selected', 'true');
cssNote.hidden = !THEMES[selected]!.hasCss;
paintPopup(THEMES[selected]!);
rows.get(selected)!.scrollIntoView({ block: 'center' });
matchBoard.checked = match;
boardStyle.value = style;
boardStyle.disabled = !match;
greenGains.checked = good === 'lichess';

enabled.addEventListener('change', () => settings.enabled.setValue(enabled.checked));
matchBoard.addEventListener('change', () => {
  boardStyle.disabled = !matchBoard.checked;
  settings.matchBoard.setValue(matchBoard.checked);
});
boardStyle.addEventListener('change', () =>
  settings.boardStyle.setValue(boardStyle.value as 'neutral' | 'accent'),
);
greenGains.addEventListener('change', () =>
  settings.good.setValue(greenGains.checked ? 'lichess' : 'theme'),
);
