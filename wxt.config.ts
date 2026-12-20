import { resolve } from 'node:path';
import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: '.',
  hooks: {
    // Ship the GPL text inside the package, as the license asks.
    'build:publicAssets': (_wxt, files) => {
      files.push({ absoluteSrc: resolve('LICENSE'), relativeDest: 'LICENSE.txt' });
    },
  },
  manifest: ({ browser }) => ({
    name: 'Lichess Themes',
    description:
      'Monkeytype color themes for Lichess, with an optional matching board. Unofficial: not affiliated with Lichess or Monkeytype.',
    permissions: ['storage'],
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'lichess-themes@hualberty',
          // Firefox asks every new add-on to declare what data it collects: none.
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
