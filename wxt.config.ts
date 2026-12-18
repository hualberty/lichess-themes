import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: '.',
  manifest: {
    name: 'Lichess Themes',
    description: 'Monkeytype themes for Lichess.',
    permissions: ['storage'],
  },
});
