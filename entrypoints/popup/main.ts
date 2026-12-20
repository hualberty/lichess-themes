import * as settings from '../../src/settings';
import { THEMES } from '../../src/themes.generated';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = $<HTMLInputElement>('enabled');
const theme = $<HTMLSelectElement>('theme');
const greenGains = $<HTMLInputElement>('green-gains');

for (const id of Object.keys(THEMES).sort()) {
  theme.add(new Option(id.replaceAll('_', ' '), id));
}

const [on, id, good] = await Promise.all([
  settings.enabled.getValue(),
  settings.themeId.getValue(),
  settings.good.getValue(),
]);
enabled.checked = on;
theme.value = id;
greenGains.checked = good === 'lichess';

enabled.addEventListener('change', () => settings.enabled.setValue(enabled.checked));
theme.addEventListener('change', () => settings.themeId.setValue(theme.value));
greenGains.addEventListener('change', () =>
  settings.good.setValue(greenGains.checked ? 'lichess' : 'theme'),
);
