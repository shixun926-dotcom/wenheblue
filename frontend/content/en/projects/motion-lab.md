---
title: motion-lab · 108 interaction studies
slug: motion-lab
lang: en
summary: 108 everyday interface responses, split into 108 small pieces you can open one by one — three groups of 36, plain HTML/CSS/JS, no dependencies, source included.
stack: [HTML, CSS, JavaScript, ES Modules]
role: Design + implementation
period: 2026.12
status: completed
cover: /assets/covers/motion-lab.jpg
coverTitle: Motion lab
coverSubtitle: 108 interface responses
coverNote: Basics / Material / System · zero dependencies
coverFit: bleed
order: 10
repo: https://github.com/shixun926-dotcom/motion-lab
demo: https://shixun926-dotcom.github.io/motion-lab/
---

## Why this is a separate site

Motion is the hardest thing to explain in writing. A screenshot freezes one frame, a paragraph about "elastic width" tells you nothing about feel, and a video still won't let you put the cursor on it. The only real acceptance test is to click it.

So this lab is built for clicking. Each tile opens a bench: the live component on the left, its measured size and state on the right, and the three source files underneath. Take them or just look.

## Three groups of 36

The groups are about the problem being solved, not the component type:

- **Basics** — the feedback you see every day: follow, like, validate, collapse, load, notify. The point is whether the state change is legible; the animation only makes it clearer.
- **Material** — surface and physical intuition: merge, snap, inertia, magnetism, spring, damping. Almost entirely curves and timing; geometry is secondary.
- **System** — switches, sliders, pickers, players, recorders, made into demos. The easiest to get right, and the easiest to get subtly wrong.

108 is deliberate: 36 each, nine columns by four rows, one screen, no scrolling.

## How the source is laid out

It started as a single file — 108 demos, 231KB, four thousand lines. Fine for personal use, bad for open source: nobody can review one effect, every change is a huge diff, and you can't take a single piece away.

Now it is one directory per effect:

```
demos/a-01/
├── index.html    markup; one scope node wraps it
├── style.css     styles; selectors prefixed with .ml-a01
├── index.mjs     logic; export mount(root, ui)
├── meta.json     number / title / states / one-line note
└── source.json   snapshot the site reads
```

`demos/a-01/index.html` runs on double-click. No install, no build. What the site shows and what the repo ships are the same code — there is no "demo version" and "source version".

## Three trade-offs

**Styles had to be scoped.** All demos used to share one global stylesheet and relied on only one being mounted at a time. After splitting that assumption dies — several groups use generic class names like `.cap`, `.val`, `.dot`. Every selector got a `.ml-<group><number>` prefix and every `@keyframes` was renamed the same way, so multiple groups can coexist on one page.

**Logic is an ES module, not inline script.** Each exports `mount(root, ui)`: `root` is the group's root element, `ui` is an optional callback that reports internal state outward. Omit it and nothing happens, so the standalone page still works. The "measured size" panel reads real `offsetWidth`, it is not a hardcoded label.

**The blog embeds it with an iframe instead of compiling it into Vue.** Componentizing 108 demos would mean either rewriting them or forcing raw DOM work into a reactive system. The iframe keeps them independent: no bundle growth, no style bleed, and the dark bench is unaffected by the page theme. The cost is that the host can't read internal state — which is exactly what it doesn't need.

## Using it

In the lab below: find a tile, click into the bench, click the state buttons to see both forms, hit "source" to pull out the drawer, `←` `→` to change groups, `ESC` to go back.

To take one into your own project, copy `style.css` and the markup, rename `.ml-xxx` to your own scope class, and port as much of the logic as you need. Each `meta.json` documents its states and intent, so nothing has to be guessed.
