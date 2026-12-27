import type { APIContext } from 'astro';
import { getPosts, postPath } from '../posts';
import { SITE } from '../site';

// The contents of the site for AI agents, in the format of https://llmstxt.org
export async function GET(context: APIContext) {
  const address = (path: string) => new URL(path, context.site).href;
  const link = (name: string, to: string, notes: string) => `- [${name.replace(/[[\]\\]/g, '\\$&')}](${to}): ${notes}`;
  const posts = await getPosts();
  const lines = [
    `# ${SITE.title}`,
    '',
    `> A personal blog about programming with AI, mostly with Claude Code. Written by ${SITE.author}, a programmer who builds tools for working with AI coding agents.`,
    '',
    `${SITE.tagline}: everything can be explained. The blog has nothing to do with Nomagic, the robotics company.`,
    '',
    '## Articles',
    '',
    ...posts.map(({ entry }) => link(entry.data.title, address(postPath(entry.id)), entry.data.description)),
    '',
    '## More',
    '',
    link('About', address('/about/'), 'who writes this blog and what “no magic” means here'),
    link('RSS', address('/rss.xml'), 'new articles as a feed'),
    link('GitHub', SITE.github, 'the tools the articles are about'),
  ];
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
