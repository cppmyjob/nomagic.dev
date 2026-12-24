import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, postPath } from '../posts';
import { SITE } from '../site';

export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter((post) => !post.draft);
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site!,
    customData: '<language>en</language>',
    items: posts.map(({ entry, date }) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: date,
      link: postPath(entry.id),
    })),
  });
}
