import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: '.',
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
