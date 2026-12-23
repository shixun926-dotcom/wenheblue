# 音乐模块音频来源

音频对象托管在阿里云 OSS 的 `music/` 目录（`https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/music/<slug>.m4a`），均由 `frontend/content/music.json` 中对应条目的哔哩哔哩视频提取音轨而来，已获得作者授权，仅用于本站播放，未作二次分发。音频文件内已写入 title / artist / album / comment / copyright 标签标明来处；仓库内不放音频，母带备份在 `assets/music/`。

| # | 曲目 | 演唱 | 文件 | 时长 | 视频来源（UP 主） |
|---|------|------|------|------|------------------|
| 1 | 我好想你 | 苏打绿 | `wo-hao-xiang-ni.m4a` | 5:29 | [BV18buH6KEut](https://www.bilibili.com/video/BV18buH6KEut) · @VV音乐局 |
| 2 | 发如雪 | 周杰伦 | `fa-ru-xue.m4a` | 5:00 | [BV18gxq6HEgX](https://www.bilibili.com/video/BV18gxq6HEgX) · @VV音乐局 |
| 3 | 可我只是海 | LBI 利比 | `ke-wo-zhi-shi-hai.m4a` | 2:56 | [BV1pGZKYGEQJ](https://www.bilibili.com/video/BV1pGZKYGEQJ) · @碍音乐 |
| 4 | 恋人 | 李荣浩 | `lian-ren.m4a` | 4:27 | [BV18bJdzzEWe](https://www.bilibili.com/video/BV18bJdzzEWe) · @一支yuuu |
| 5 | 虚拟 | 陈粒 | `xu-ni.m4a` | 3:59 | [BV19j411p7xu](https://www.bilibili.com/video/BV19j411p7xu) · @JLRS-LeoFM |
| 6 | 有我呢 | 郭一凡 | `you-wone.m4a` | 4:35 | [BV1UvcMzsENK](https://www.bilibili.com/video/BV1UvcMzsENK) · @你去巴黎我在北京 |
| 7 | 浴室 | deca joins | `yu-shi.m4a` | 4:20 | [BV1Uf4m6HE6j](https://www.bilibili.com/video/BV1Uf4m6HE6j) · @VV音乐局 |
| 8 | 带我走 | 杨丞琳 | `dai-wo-zou.m4a` | 4:51 | [BV1G34y1w7Tw](https://www.bilibili.com/video/BV1G34y1w7Tw) · @JLRS-LeoFM |
| 9 | 搁浅 | 周杰伦 | `ge-qian.m4a` | 4:01 | [BV1sbeL6MEGi](https://www.bilibili.com/video/BV1sbeL6MEGi) · @维登音乐 |
| 10 | 失眠 | Suki刘舒妤 | `shi-mian.m4a` | 3:32 | [BV1FCiiB4E5H](https://www.bilibili.com/video/BV1FCiiB4E5H) · @VV音乐局 |
| 11 | 烟花易冷 | 周杰伦 | `yan-hua-yi-leng.m4a` | 4:24 | [BV17Nu66eEab](https://www.bilibili.com/video/BV17Nu66eEab) · @维登音乐 |
| 12 | 赤と青 | ROTH BART BARON | `aka-to-ao.m4a` | 3:14 | [BV1gAj36ZEYB](https://www.bilibili.com/video/BV1gAj36ZEYB) · @听清工作室 |
| 13 | 下完这场雨 | 后弦 | `xia-wan-zhe-chang-yu.m4a` | 4:34 | [BV1aMhJzqEGF](https://www.bilibili.com/video/BV1aMhJzqEGF) · @JLRS-LeoFM |
| 14 | 雨过后的风景 | 蔡诗芸 | `yu-guo-hou-de-feng-jing.m4a` | 4:04 | [BV1596MBSEmZ](https://www.bilibili.com/video/BV1596MBSEmZ) · @狡兔音乐 |
| 15 | 天龙八部之宿敌 | 许嵩 | `tian-long-ba-bu-zhi-su-di.m4a` | 4:27 | [BV1Rs4y1X7RY](https://www.bilibili.com/video/BV1Rs4y1X7RY) · @JLRS-LeoFM |

- 提取方式：取 B 站视频最高码率音轨（DASH audio 30280），以 `-c:a copy` 无重编码封装为 `.m4a`（faststart），保留原始采样率与码率。
- OSS 对象：`music/<slug>.m4a`，`Content-Type: audio/mp4`、`Cache-Control: public, max-age=31536000, immutable`、`x-oss-object-acl: public-read`，支持 Range 分段请求。
- 结构化清单：`sources.json`（含 BV 号、UP 主、原视频标题、来源链接与 OSS 地址）。
- 若原视频下架，需重新获取；页面上的来源链接仍指向原投稿。
