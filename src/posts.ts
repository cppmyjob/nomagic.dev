import { getCollection } from 'astro:content';

/** All articles, newest first. In `astro dev` a draft replaces the published article with the same address. */
export async function getPosts() {
  const published = (await getCollection('posts')).map((entry) => ({
    entry,
    date: entry.data.published,
    draft: false,
  }));
  if (!import.meta.env.DEV) return published.sort(newestFirst);

  const drafts = (await getCollection('drafts')).map((entry) => ({
    entry,
    date: entry.data.published ?? new Date(),
    draft: true,
  }));
  const replaced = new Set(drafts.map((post) => post.entry.id));
  return [...drafts, ...published.filter((post) => !replaced.has(post.entry.id))].sort(newestFirst);
}

export type Post = Awaited<ReturnType<typeof getPosts>>[number];

function newestFirst(a: { date: Date }, b: { date: Date }) {
  return b.date.valueOf() - a.date.valueOf();
}

export function postPath(id: string) {
  return `/posts/${id}/`;
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
