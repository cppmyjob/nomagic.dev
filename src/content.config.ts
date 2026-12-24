import { existsSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const article = {
  title: z.string().min(10).max(110),
  // Shown under the title, in the list of articles, in search results and in the feed.
  description: z.string().min(50).max(200),
  // What the article was checked with: tools, versions, dates.
  testedWith: z.string().optional(),
  updated: z.coerce.date().optional(),
};

// An article is a folder: src/content/posts/<address>/index.md, with its pictures next to it.
const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '*/index.md' }),
  schema: z.strictObject({ ...article, published: z.coerce.date() }),
});

// `astro dev` also shows drafts. They are kept outside this repository, in the folder that
// DRAFTS in .env names: <DRAFTS>/<address>/<any folder>/index.md. A build never reads it,
// so a draft cannot reach the site.
const DRAFTS = import.meta.env.DEV ? process.env.DRAFTS : undefined;
const drafts = defineCollection({
  loader:
    DRAFTS && existsSync(DRAFTS)
      ? glob({ base: DRAFTS, pattern: '*/*/index.md', generateId: ({ entry }) => entry.split('/')[0] })
      : () => [],
  schema: z.strictObject({ ...article, published: z.coerce.date().optional() }),
});

export const collections = { posts, drafts };
