# Fabio Maia · successive approximations of reality

Write on the **site-source** branch. A push to this branch runs tests, builds static pages, and deploys the public directory through GitHub Actions. The master branch is a historical snapshot. No manual copying is required.

## Write a post

Use Node 24 and run `npm ci --ignore-scripts` once after cloning the branch. In this checkout dependencies are already installed.

```sh
npm run new -- nature-of-time en
npm run dev
```

Open [the preview](http://127.0.0.1:4173/) and edit `drafts/nature-of-time.en.md`. The browser updates on save. Stop with Ctrl+C. Use `pt` for Brazilian Portuguese. Drafts stay local, so keep a separate backup. Files under assets are always published. Keep private images outside assets until ready.

```markdown
---
title: "How long is now?"
date: 2026-12-13
topic: Philosophy
tag: philosophy
---

Write the opening here. An inline expression looks like $E=mc^2$.

$$
\int_0^1 x^2 \, dx = \frac13
$$

A question worth revisiting.[^time]

[^time]: A short note with a [link](https://www.fabiomaia.org/).
```

Use a lowercase URL slug with hyphens. Quote titles that contain punctuation. Dates determine archive order only. Future dates do not delay publication. Use one-line footnote definitions with unique names. Escape literal dollar signs with a backslash. KaTeX renders supported LaTeX expressions at build time. Use `![Description](assets/photo.jpg)` for images.

## Publish

Check the date and run these commands from the checkout.

```sh
npm run ready -- nature-of-time en
npm test && npm run build
git add content/nature-of-time.en.md
git commit -m "Publish How long is now?"
git push
```

Stage any associated images with the article. Follow the [deployment](https://github.com/fwmm/fwmm.github.io/actions) and check the [site](https://www.fabiomaia.org/). A failed build leaves the previous deployment in place. To roll back, revert the relevant commit on site-source and push the revert.

You can also write directly in `content/slug.en.md` or `content/slug.pt.md`. Both archives list the essay. Each feed contains only its own language. Use the same slug, date and tag for a translation and localize the title and topic. A missing translation sends the language switch to the other archive. A file in content with `draft: true` is excluded from the site but remains visible in the public Git repository. Never commit confidential material.

## Existing content

The two migrated posts retain their original folder layout and legacy links. Edit their Markdown and meta.json in place. The Portuguese RSS feed keeps its historic identifiers at /feed.xml. English uses /feed-en.xml. Edit about.en.md and about.pt.md for the biography. Preserve the www.fabiomaia.org custom domain and HTTPS setting in Pages.
