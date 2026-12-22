# Third-party notices and credits

This project is an original **Paper & Glass** theme and Astro implementation. It is derived in part from the architecture and content model of [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly), which itself builds on [saicaca/Fuwari](https://github.com/saicaca/fuwari). We are grateful to both projects.

We do **not** include Firefly's anime wallpapers, music, avatars, Live2D/Spine models, sample articles or other third-party theme assets. The cover images, portrait placeholder, favicon and visual system in this repository were created for this project. The design research notes in `docs/research/` are our own summaries; `.research/` (upstream checkout, build logs and reference captures) is not part of the public repository.

## Firefly / Fuwari

- **Firefly** — Copyright (c) 2024 saicaca, Copyright (c) 2025 CuteLeaf. Licensed under the MIT License: https://github.com/CuteLeaf/Firefly/blob/main/LICENSE
- **Fuwari** — Copyright (c) 2024 saicaca. Licensed under the MIT License: https://github.com/saicaca/fuwari/blob/main/LICENSE

The MIT copyright notices are reproduced in this repository's [LICENSE](LICENSE). Firefly and Fuwari are not affiliated with this project and do not endorse it.

What we took from them: content-collection and Markdown/MDX architecture ideas, Astro build experience, and the idea of optional Pagefind search. The Paper & Glass layout, CSS, components, icons, scripts and copy were written for this project; the report in `docs/research/firefly-audit.md` explains the build-vs-fork decision.

## Fonts

- **Inter** (variable, Latin subset; `src/assets/fonts/*.woff2`) — Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter). Licensed under the **SIL Open Font License, Version 1.1**. The full license text is in [`licenses/Inter-OFL.txt`](licenses/Inter-OFL.txt).

Chinese text uses the visitor's system UI fonts (PingFang SC, Noto Sans SC, Microsoft YaHei, etc.); no Chinese webfont files are bundled.

## Runtime and build dependencies

Direct dependencies are listed in [`package.json`](package.json) and pinned in `pnpm-lock.yaml`. They are not vendored into this repository; each keeps its own license:

- [Astro](https://astro.build/) — MIT
- [@astrojs/mdx](https://docs.astro.build/en/guides/integrations-guide/mdx/), [@astrojs/rss](https://docs.astro.build/en/guides/rss/), [@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/) — MIT
- [Shiki](https://shiki.style/) (via Astro's built-in syntax highlighting) — MIT; the grayscale token theme in `src/config/code-theme.mjs` was authored for this project
- [Pagefind](https://pagefind.app/) — MIT (search index is generated at build time)
- [Playwright](https://playwright.dev/) (`playwright-core`, used only by local QA and screenshot scripts) — Apache-2.0
- [rehype-slug](https://github.com/rehypejs/rehype-slug) — MIT

A full transitive license report can be produced with `pnpm licenses list`. No warranty is provided for third-party components beyond their own licenses.

## Design references

The design research cites [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/), [Apple China](https://www.apple.com.cn/), and several independent personal sites for study only (Paco Coursey, Arun Venkatesan, Szymon Kaliski, Rauno Freiberg, Emil Kowalski, antfu.me, Luke Harris). No layouts, code or assets were copied from those sites. Source links and observations are in [`docs/research/design-benchmarks.md`](docs/research/design-benchmarks.md).

## Sample content

All names, personal details, entries, projects, dates and activity numbers shipped in `src/content`, `src/data` and `src/config/site.ts` are **placeholder sample content**. They are not statements about any real person, and they are intended to be replaced before the site is published under a real identity. See [`docs/CONTENT-TODO.md`](docs/CONTENT-TODO.md).
