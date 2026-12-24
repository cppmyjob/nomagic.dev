// @ts-check
import { existsSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// DRAFTS in .env names a folder with drafts outside this repository, see src/content.config.ts.
if (existsSync('.env')) process.loadEnvFile('.env');
const drafts = process.env.DRAFTS ? [process.env.DRAFTS] : [];

export default defineConfig({
  site: 'https://nomagic.dev',
  trailingSlash: 'always',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light-dark()',
    },
  },
  // The font files live in this repository, so a build needs no network.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Overpass',
      cssVariable: '--font-text',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/overpass.woff2'], weight: '100 900', style: 'normal' },
          { src: ['./src/assets/fonts/overpass-italic.woff2'], weight: '100 900', style: 'italic' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Overpass Mono',
      cssVariable: '--font-code',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [{ src: ['./src/assets/fonts/overpass-mono.woff2'], weight: '300 700', style: 'normal' }],
      },
    },
  ],
  vite: { server: { fs: { allow: ['.', ...drafts] } } },
});
