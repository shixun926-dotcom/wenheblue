---
title: 镜像 403 是谁的问题？：一次 WeBASE-Front 下载排错
slug: webase-front-403
lang: zh
date: 2026-12-09
category: tech
tags: [FISCO BCOS, WeBASE-Front, 下载, 403, 排错]
summary: 跟着教程用 wget 下载 webase-front.zip，GitHub 报连接被拒，官方文档给的腾讯云镜像报 403。实测镜像的两种写法都返回 403，issue 记录这个镜像从 2025 年起统一拒绝。最后在宿主机浏览器下载、SFTP 推进虚拟机，绕开代理每秒 2.63 KB 的速度。
cover: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/webase-front-403-cover.webp
coverThumb: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/webase-front-403-thumb.webp
coverAlt: 镜像 403，谁的锅？一次 WeBASE-Front 下载排错
---

第二条 `wget` 返回 403 的时候，我以为是自己防火墙没关。

## 一、两条路都堵了

教程给了两个地址。GitHub 直连报 `Connection refused`，连的是 `20.205.243.166:443`。换成文档推荐的腾讯云镜像，报 `ERROR 403: Forbidden`。

两个错长得不像，我按两种不同的问题查了半小时。

## 二、镜像地址早就失效了

我实测了镜像的两种写法。

| 地址片段 | 结果 |
| --- | --- |
| `WeBASE/release/download/v1.5.5/` | 403 |
| `WeBASE/releases/download/v1.5.5/` | 403 |

GitHub 的 issue #323 写得更直接：从 2025 年 1 月起，v1.5.5 的组件包在这个镜像上统一返回 403。

不是我的网络问题。是教程过时了。

## 三、能下载不等于下载得快

换 `gh-proxy.com` 代理后返回 200，文件大小 `142310660` 字节。进度条停在 `2.63KB/s`，ETA 三小时十九分。

宿主机这边有实数。Edge 的下载记录：`14:15:54` 开始，`14:22:12` 结束，`377.8` 秒下完同样的 `142310660` 字节，平均 `368KB/s`。六分十八秒，对三小时十九分。

我在宿主机浏览器下载，再用 FinalShell 推到虚拟机。代价是多一步手动搬运，省下三小时。

## 四、现在

安装包已经解压，SDK 证书已经拷进 `conf/`，`bash start.sh` 显示进程在跑。JDK 17 不在官方支持的 8～14 范围内，服务能不能真正起来还没验证。

打开 `http://192.168.234.128:5002`，看页面能不能进。进不去就查 `log/webase-front.log`。

## 附：WeBASE-Front 安装包

教程给的地址一个连接被拒、一个 403，这份包留在这里省事。它是从 `gh-proxy.com` 代理取回的原始 zip，`142310660` 字节，未做任何改动。

| 文件 | 大小 | 下载 |
| --- | --- | --- |
| `webase-front.zip`（v1.5.5） | 135.7 MB | [下载](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/webase-front/webase-front.zip) |

SHA-256：

```text
82ba0012eeb18c9e21e035f5b82463e95eecc52388ab3ca201a5cd22a9262d6d  webase-front.zip
```

解压后把 SDK 证书放进 `conf/`，再 `bash start.sh`。JDK 版本那件事见上一节，与这份包无关。
