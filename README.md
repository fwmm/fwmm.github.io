# Fabio Maia · successive approximations of reality

Open [Home](public/index.html) or [Início](public/pt/index.html) locally. The public directory contains the whole website. No server, external fonts or runtime packages are needed. The only browser script filters the archive by topic.

## Editing

Use Node.js 22 or newer and run `node build.mjs` in this directory. The bundled Markdown parser is Marked 17.0.5, with its license in vendor. The build overwrites generated pages in public. Use a fresh output folder for a release if you have removed or renamed an essay.

- Edit about.en.md and about.pt.md for the biography. Both are proposed copy.
- For a new essay, copy a folder in content and give it a unique lowercase URL slug. Update the two titles, ISO date, shared tag and localized topic in meta.json. Remove the legacyGuid, published, category and translation fields unless applicable. Write en.md and pt.md. Both versions are required by this build.
- For notes use `[^key]` in the text and a single line `[^key]: Note text` below it. Use a distinct key for each note. For equations, put native MathML directly in trusted Markdown, for example `<math display="block"><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></math>`.
- Reference images as `![Description](assets/name.jpg)`. Put the file in assets. Relative links between essays use the slug followed by .html in both languages.

## Migration and release

The two dated posts and Bitcoin photo came from [fwmm/fwmm.github.io](https://github.com/fwmm/fwmm.github.io) at revision 2da8ce5d41c94c013ee307f1dea00f48ddcc77a3. The Portuguese prose is original. Hidden comments were excluded and the image link was localized. The English essays are new translations. The 2016 translation shortens a technical passage. The old drafts and undated Jekyll welcome file are excluded.

1. Review the translations and About copy, then check the site in desktop and mobile browsers. Historical outbound references are retained and may have expired.
2. Keep the original repository and its current revision for rollback. Preview a separate build before changing hosting. Compare the legacy redirects with actual published URLs. The aliases cover dated and category-based Jekyll paths, including variants for punctuation in the 2018 categories.
3. Deploy only the contents of public to the static host after approval. The current canonical domain and CNAME use www.fabiomaia.org from the original configuration. If the domain changes, update both values in build.mjs. English is at the root and Brazilian Portuguese is under /pt/. The Portuguese feed is at /feed.xml and /pt/feed.xml with the original item IDs. English uses /feed-en.xml.
4. Check both domain variants, HTTPS, legacy paths, RSS and language links on the host. Roll back to the previous deployment if needed.
