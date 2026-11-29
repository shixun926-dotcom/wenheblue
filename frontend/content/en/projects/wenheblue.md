---
title: This site — wenheblue.cn
slug: wenheblue
lang: en
summary: A deliberately small personal site: writing, a few projects, and a guestbook that stays out of the way.
stack: [Vue 3, Vite, TypeScript, Spring Boot, Nginx]
role: Design and build
period: 2026.11
status: live
cover: /assets/covers/wenheblue.jpg
coverTitle: wenheblue.cn
coverSubtitle: Deliberately small, on purpose
coverNote: 15 pages · two themes · 353 KB first load
coverPosition: center 30%
order: 1
---

## The problem

I needed somewhere to write for years, and somewhere to keep a few projects. Most blog themes fall into two camps: so minimal there is no room for work, or so decorative the text is squeezed into a middle column.

Three real constraints: long Chinese text has to read well, the site has to be bilingual, and comments have to be mine.

## Trade-offs

**No off-the-shelf CMS.** A bilingual content model and a project template both need custom work; theming an existing CMS costs more than building the pages. Content lives as Markdown in Git — writing is committing.

**Lists for writing, cards for projects.** The two kinds of content feel different, so they should look different. A reader can tell at a glance what is meant to be read and what is meant to be looked at.

**Comments collapsed by default.** The comment bundle does not load on first paint. That saves bandwidth, and more importantly, attention.

## Implementation notes

- Light and dark themes share semantic colour tokens; no component hard-codes a colour
- Bilingual routing uses the `/zh` and `/en` prefixes; a missing translation does not fall back — it simply stays out of that language's index
- The table of contents only lists H2; a third level becomes noise
- Three anti-spam layers: honeypot, submit timing, rate limits. First comment goes to review

## Outcome

First paint lands at 1.8s on 4G, with about 120KB of script on an article page. The writing loop is: new Markdown file, write, commit, deploy.

If I started again, I would fix the cover-image spec earlier. The first three posts had different aspect ratios, the list page cropped them badly, and I redid all of them in one pass.
