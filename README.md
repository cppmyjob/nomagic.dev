# nomagic.dev

Source of [nomagic.dev](https://nomagic.dev), a blog about programming with AI.

## Run it

You need Node.js 22.23 or newer.

```bash
npm ci
npm run dev    # the site at http://localhost:4321
npm test       # builds the site, then checks links, addresses, the feed, the sitemap and llms.txt
```

An article is a folder in `src/content/posts`. The folder name becomes the address, `index.md` holds the text, and the pictures lie next to it. The fields at the top of `index.md` are described in [`src/content.config.ts`](src/content.config.ts); a build stops if one is missing or misspelled.

To see drafts next to the articles in `npm run dev`, keep them outside this folder and name the place in `.env`: `DRAFTS=../my-drafts`. A build never reads them.

The built site is in the `gh-pages` branch, and GitHub Pages serves it from there.

## Found a mistake?

Open an [issue](https://github.com/cppmyjob/nomagic.dev/issues).

## Licence

- **Code:** [MIT](LICENSE).
- **Articles and pictures** in `src/content`: © cppmyjob, all rights reserved. Links and short quotes are welcome.
- **Fonts** in `src/assets/fonts`: [SIL Open Font License](src/assets/fonts/LICENSE).
