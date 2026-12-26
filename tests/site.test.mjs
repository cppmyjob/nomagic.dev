// Checks the built site in dist/. `npm test` builds it first.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const SITE = 'https://nomagic.dev';
const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');

const files = new Set(
  readdirSync(dist, { recursive: true })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => statSync(join(dist, file)).isFile()),
);
const read = (file) => readFileSync(join(dist, file), 'utf8');
const pages = [...files]
  .filter((file) => file.endsWith('.html'))
  .map((file) => ({ file, address: `/${file.replace(/(^|\/)index\.html$/, '$1')}`, html: read(file) }));
const articles = readdirSync(join(root, 'src/content/posts'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const decode = (text) => text.replaceAll('&quot;', '"').replaceAll('&#38;', '&').replaceAll('&amp;', '&');
const matches = (text, pattern) => [...text.matchAll(pattern)].map((match) => decode(match[1]));

/** Every address a page mentions: links, pictures, scripts, styles and the picture for social networks. */
function addresses(html) {
  return [
    ...matches(html, /\s(?:href|src)="([^"]*)"/g),
    ...matches(html, /\ssrcset="([^"]*)"/g).flatMap((set) => set.split(',').map((item) => item.trim().split(/\s+/)[0])),
    ...matches(html, /<meta property="og:(?:image|url)" content="([^"]*)"/g),
  ];
}

test('every page has a title, a description, one main heading and its own address', () => {
  assert.ok(pages.length >= 3, 'the site is built');
  for (const { file, address, html } of pages) {
    assert.match(html, /<html lang="en">/, file);
    assert.match(html, /<title>[^<]{5,}<\/title>/, `${file}: title`);
    assert.match(html, /<meta name="description" content="[^"]{20,}"/, `${file}: description`);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${file}: one h1`);
    if (file === '404.html') assert.match(html, /<meta name="robots" content="noindex"/);
    else assert.deepEqual(matches(html, /<link rel="canonical" href="([^"]*)"/g), [SITE + address], file);
  }
});

test('no address inside the site is broken', () => {
  const broken = [];
  for (const page of pages) {
    for (const address of addresses(page.html)) {
      const url = new URL(address, SITE + page.address);
      if (url.origin !== SITE) continue;
      if (page.file === '404.html' && url.pathname.startsWith('/404')) continue;
      const file = decodeURIComponent(url.pathname).slice(1).replace(/(^|\/)$/, '$1index.html');
      if (!files.has(file)) broken.push(`${page.file}: ${address}`);
      else if (url.hash && !read(file).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) {
        broken.push(`${page.file}: ${address} (no such heading)`);
      }
    }
  }
  assert.deepEqual(broken, []);
});

test('every picture has a description', () => {
  for (const { file, html } of pages) {
    for (const [picture] of html.matchAll(/<img\s[^>]*>/g)) assert.match(picture, /\salt="[^"]+"/, `${file}: ${picture}`);
  }
});

test('a wide picture always has a version for phones, and the other way round', () => {
  for (const { file, html } of pages) {
    const names = (kind) => matches(html, new RegExp(`<img\\s[^>]*?src="[^"]*?([\\w-]+)-${kind}\\.[^"]*"`, 'g')).sort();
    assert.deepEqual(names('wide'), names('phone'), file);
  }
});

test('the site has the articles of src/content/posts and no others', () => {
  const built = pages.filter((page) => page.file.startsWith('posts/')).map((page) => page.file.split('/')[1]);
  assert.deepEqual(built.sort(), articles);
  assert.ok(![...files].some((file) => file.endsWith('.html') && read(file).includes('only on your computer')));
});

test('GitHub Pages can serve the site as it is, at its own address', () => {
  assert.ok(files.has('.nojekyll'), 'without this file GitHub leaves out _astro/, where the styles are');
  assert.equal(read('CNAME').trim(), new URL(SITE).hostname);
});

test('the feed and the sitemap list every article', () => {
  const expected = articles.map((name) => `${SITE}/posts/${name}/`);
  assert.deepEqual(matches(read('rss.xml'), /<item>.*?<link>([^<]*)<\/link>/gs).sort(), expected);
  const sitemap = matches(read('sitemap-0.xml'), /<loc>([^<]*)<\/loc>/g);
  for (const address of [`${SITE}/`, `${SITE}/about/`, ...expected]) assert.ok(sitemap.includes(address), address);
});

test('the sitemap says when every article last changed', () => {
  const sitemap = read('sitemap-0.xml');
  for (const name of articles) {
    const [, day] = read(`posts/${name}/index.html`).match(/"dateModified":"([^"]+)"/);
    assert.ok(sitemap.includes(`/posts/${name}/</loc><lastmod>${day}T`), name);
  }
});

test('search engines can check the IndexNow key: the file holds its own name', () => {
  const keys = [...files].filter((file) => /^[0-9a-f]{32}\.txt$/.test(file));
  assert.equal(keys.length, 1);
  assert.equal(read(keys[0]).trim(), keys[0].slice(0, -4));
});

test('every article has comments, and they link back to its own address', () => {
  for (const { file, address, html } of pages) {
    const comments = html.match(/<script\s[^>]*src="https:\/\/giscus\.app\/client\.js"[^>]*>/)?.[0];
    if (!file.startsWith('posts/')) {
      assert.equal(comments, undefined, file);
      continue;
    }
    assert.match(comments, /\sdata-repo="cppmyjob\/nomagic\.dev"/, file);
    assert.match(comments, /\sdata-repo-id="[^"]+"/, file);
    assert.match(comments, /\sdata-category-id="[^"]+"/, file);
    assert.deepEqual(matches(html, /<meta name="giscus:backlink" content="([^"]*)"/g), [SITE + address], file);
  }
});

test('every page counts a visit once', () => {
  for (const { file, html } of pages) {
    const counters = matches(html, /<script\s[^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"[^>]*data-cf-beacon="([^"]*)"/g);
    assert.equal(counters.length, 1, file);
    assert.match(JSON.parse(counters[0]).token, /^[0-9a-f]{32}$/, file);
  }
});

test('a page loads nothing from other sites, except the comments and the visit counter', () => {
  for (const { file, html } of pages) {
    const loaded = [
      ...matches(html, /<(?:script|img|iframe|source)\s[^>]*?src="([^"]*)"/g),
      ...matches(html, /<link\s[^>]*rel="(?:stylesheet|preload|icon)"[^>]*href="([^"]*)"/g),
      ...matches(html, /<link\s[^>]*href="([^"]*)"[^>]*rel="(?:stylesheet|preload|icon)"/g),
    ];
    for (const address of loaded) {
      const { origin } = new URL(address, SITE);
      assert.ok([SITE, 'https://giscus.app', 'https://static.cloudflareinsights.com'].includes(origin), `${file}: ${address}`);
    }
  }
});
