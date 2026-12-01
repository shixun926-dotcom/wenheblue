---
title: 滚木审核员？
slug: guestbook-reviewer
lang: zh
date: 2026-12-01
category: tech
tags: [留言板, 系统设计, 复盘]
summary: 留言板曾要求首次留言先审核，但站点既没有登录也没有管理入口，所有留言都卡在审核态。本文记录这次 bug 的起因、定位与修复，以及仍在处理的实时更新问题。
cover: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/guestbook-reviewer-cover.webp
coverThumb: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/guestbook-reviewer-thumb.webp
coverAlt: 滚木审核员？——留言板审核 bug 复盘封面
featured: true
---

绷不住了，网页留言板有个很大的 bug：此前首次发布留言需要经过审核，但站点既没有内置管理员身份，也没有任何登录入口。结果，所有留言都被拦在审核态，谁也看不到。

## 一、起因

留言板模块建好之后，我有段时间没再发过留言——一直在更新别的东西，而且当时还没接入阿里云 OSS，就想等图片上传打通后再回来查看。结果今天发完才发现：留言进了审核。

## 二、发现

问题并不复杂：后端给首次留言加了“待审核”状态，但前端没有管理端，站点也没有登录体系，所以没有任何人能去点“通过”。（虽然也没几个人发其实。）

## 三、解决

现在审核步骤已经删除：提交即公开，留言可以直接上板。历史遗留的待审核留言也已统一恢复为可见，不用再等一个永远不会出现的管理员。

## 四、还在处理

实时更新仍在解决中。目前刷新页面即可看到最新留言，这块正在严肃解决。
