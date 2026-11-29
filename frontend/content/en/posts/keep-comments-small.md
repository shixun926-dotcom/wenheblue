---
title: Keeping the comment system small
slug: keep-comments-small
lang: en
date: 2026-11-24
category: tech
tags: [backend, design, anti-spam]
summary: A guestbook does not need to be another social network. It needs three things: you can write, others can read, and it does not fill up with spam.
featured: true
---

When I added comments to this blog, I started from the field list of a mature product: nickname, email, website, avatar, location, device, level, likes, reply count, last active. A dozen fields — that looks like a real comment system.

Then I remembered this site might get three comments a day.

## One: cut half the fields

Every extra field lowers the cost of a spam submission and raises the cost of moderation. Readers only ever fill in four.

| Field | Kept | Why |
| --- | --- | --- |
| nickname | yes | the only visible identity |
| email | yes | private, used for recognition only |
| content | yes | the point |
| website | yes | a blogging convention, with `nofollow` |
| avatar | no | an initial in a coloured circle is enough |
| location | no | no use case |
| device / UA | logged only | useful when debugging, never displayed |

The endpoint became short:

```json
POST /api/comments
{
  "nickname": "Ache",
  "email": "a@example.com",
  "content": "I disagree with the conclusion in section three…",
  "pageKey": "keep-comments-small"
}
```

Four business fields plus a page key. That key is the most important decision here: it lets post comments and the standalone guestbook share one table, one moderation queue, and one frontend component.

## Two: make moderation light

I am not adding a CAPTCHA. A puzzle stops people; the enemy of a guestbook is a script.

Four layers, cheapest first:

1. A honeypot field, hidden from readers and visible to crawlers. Any value means discard.
2. Elapsed time. Less than three seconds between page load and submit is a bot.
3. Rate limits. Three per IP per ten minutes, thirty site-wide per hour.
4. First comment goes to review. Once approved, that email is trusted afterwards.

The fourth layer is the only one with state, and it is the reason the scheme works: a real reader is stopped once, a script is stopped every time.

## Three: skip notifications

I considered email alerts. That means a queue, templates, unsubscribe, bounce handling, and a decent chance of landing in spam.

Then I did the arithmetic: the volume here is small enough that I check the list once a day. Notifications solve a volume problem, and there is no volume.

## Four: the result

Two weeks in: 31 comments, 4 spam submissions, all caught by the honeypot and the timing check. None reached manual review.

About 60% less code than planned. More importantly, I still know what every line does — six months from now I will not have to re-read my own work before changing it.
