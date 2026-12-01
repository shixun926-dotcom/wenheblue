---
title: The reviewer nobody could be?
slug: guestbook-reviewer
lang: en
date: 2026-12-01
category: tech
tags: [guestbook, backend, postmortem]
summary: The guestbook once held first-time comments for review, but the site had no login and no admin. Every comment stayed invisible. A short postmortem of the bug, the fix, and the live-update work still in progress.
cover: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/guestbook-reviewer-cover.webp
coverThumb: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/guestbook-reviewer-thumb.webp
coverAlt: The reviewer nobody could be — guestbook bug postmortem cover
featured: true
---

I can't hold it in: the guestbook had a big bug. First-time comments were held for review, but the site had no built-in admin role and no login at all. Every comment was stuck in limbo, invisible to everyone.

## One: how it started

After I built the guestbook module, I stopped testing it for a while. I was busy with other parts of the site, and image upload to Aliyun OSS was not connected yet, so I planned to come back after that was done. When I finally posted today, I found the comment had entered review.

## Two: what I found

The cause was simple. The backend marked first comments as pending, but there was no admin screen on the frontend and no authentication system anywhere. Nobody could ever approve them. (Not that many people posted, to be fair.)

## Three: the fix

The review step is gone. Comments are public as soon as they are submitted, and they land on the board directly. Old pending comments have been restored to visible as well, so no one has to wait for an admin who will never show up.

## Four: still in progress

Live updates are still being worked on. For now, refresh the page to see the newest note. This one is being taken very seriously.
