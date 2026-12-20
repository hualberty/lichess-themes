import { isLight } from '../../src/mapping';
import * as settings from '../../src/settings';
import { THEMES } from '../../src/themes.generated';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = $<HTMLInputElement>('enabled');
const theme = $<HTMLSelectElement>('theme');
const greenGains = $<HTMLInputElement>('green-gains');

const matchBoard = $<HTMLInputElement>('match-board');
const boardStyle = $<HTMLSelectElement>('board-style');
const cssNote = $<HTMLParagraphElement>('css-note');

// Group themes into Dark and Light, each sorted by name.
const groups = { Dark: document.createElement('optgroup'), Light: document.createElement('optgroup') };
for (const [label, group] of Object.entries(groups)) {
  group.label = label;
  theme.append(group);
}
for (const [id, t] of Object.entries(THEMES).sort(([a], [b]) => a.localeCompare(b))) {
  groups[isLight(t) ? 'Light' : 'Dark'].append(new Option(id.replaceAll('_', ' '), id));
}
const showCssNote = () => {
  cssNote.hidden = !THEMES[theme.value]?.hasCss;
};

const [on, id, good, match, style] = await Promise.all([
  settings.enabled.getValue(),
  settings.themeId.getValue(),
  settings.good.getValue(),
  settings.matchBoard.getValue(),
  settings.boardStyle.getValue(),
]);
matchBoard.checked = match;
boardStyle.value = style;
boardStyle.disabled = !match;
enabled.checked = on;
theme.value = id;
showCssNote();
greenGains.checked = good === 'lichess';

enabled.addEventListener('change', () => settings.enabled.setValue(enabled.checked));
theme.addEventListener('change', () => {
  showCssNote();
  settings.themeId.setValue(theme.value);
});
greenGains.addEventListener('change', () =>
  settings.good.setValue(greenGains.checked ? 'lichess' : 'theme'),
);
matchBoard.addEventListener('change', () => {
  boardStyle.disabled = !matchBoard.checked;
  settings.matchBoard.setValue(matchBoard.checked);
});
boardStyle.addEventListener('change', () =>
  settings.boardStyle.setValue(boardStyle.value as 'neutral' | 'accent'),
);
