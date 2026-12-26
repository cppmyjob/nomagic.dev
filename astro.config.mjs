// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// DRAFTS in .env names a folder with drafts outside this repository, see src/content.config.ts.
if (existsSync('.env')) process.loadEnvFile('.env');
const drafts = process.env.DRAFTS ? [process.env.DRAFTS] : [];

/** The day an article last changed: `updated`, or else `published`. Search engines look at it in the sitemap. */
function lastChange(name) {
  const [, head] = readFileSync(new URL(`./src/content/posts/${name}/index.md`, import.meta.url), 'utf8').split(/^---$/m);
  return (head.match(/^updated: *(\S+)/m) ?? head.match(/^published: *(\S+)/m))?.[1];
}

export default defineConfig({
  site: 'https://nomagic.dev',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      serialize(item) {
        const name = item.url.match(/\/posts\/([^/]+)\/$/)?.[1];
        return name ? { ...item, lastmod: lastChange(name) } : item;
      },
    }),
  ],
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
