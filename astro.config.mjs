import { defineConfig } from 'astro/config';
import { localEditor } from './editor/local-plugin.ts';

export default defineConfig({
  site: 'https://thepetko.github.io',
  base: '/apesa-web',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: false,
  devToolbar: { enabled: false },
  vite: { plugins: [localEditor()], server: { strictPort: true } },
});
