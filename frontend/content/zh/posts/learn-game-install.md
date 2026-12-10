---
title: 学习版游戏安装：关掉防护、解压、覆盖补丁
slug: learn-game-install
lang: zh
date: 2026-12-10
category: tech
tags: [游戏安装, Windows Defender, 联机补丁, 纯英文路径]
summary: 双击没反应，解压出来的文件还少了一半——问题通常不在游戏本身，而在两步操作上。实时防护会把补丁里的 DLL 当威胁删掉，中文路径会让启动器直接静默失败。四步按顺序做完就能进游戏，文末附安装包直链与哈希。
cover: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install-cover.webp
coverThumb: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install-thumb.webp
coverAlt: 学习版游戏怎么玩？游戏安装与常见问题排查
featured: true
---

四步做完就能玩：关掉 Windows 的实时防护和防火墙、解压到纯英文路径、用联机补丁覆盖同名文件、双击根目录的 `.exe`。任何一步做错，症状都一样——双击没反应，或者解压出来的文件少了一半。

本文只讲方法，不提供资源。

## 一、先关掉系统自带的拦截

Windows 自带的 Defender 会把补丁里的 DLL 当成威胁删掉，`winmm.dll`、`SteamFix64.dll` 这类文件解压出来几分钟就没了。所以第一步不是装游戏，是关拦截。

1. 设置里搜索 `Windows 安全中心`，进入「病毒和威胁防护」。
2. 点「病毒和威胁防护」设置下的「管理设置」。
3. 这一页的开关全部关掉。「实时保护」是必须关的那个，其余一并关掉更省事。
4. 回设置搜索「防火墙」，打开「Windows Defender 防火墙」的「自定义设置」，专用网络和公用网络都勾「关闭 Windows Defender 防火墙」，点确定。

![病毒和威胁防护页面](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/01-virus-protection.jpg)

*「病毒和威胁防护」页面，入口在「病毒和威胁防护」设置下的「管理设置」。*

![Defender 管理设置页](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/02-defender-settings.jpg)

*管理设置页，所有开关都关掉；「实时保护」关掉之后系统会标红提示，属正常。*

![防火墙自定义设置](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/03-firewall-off.jpg)

*防火墙走的是控制面板的「自定义设置」，专用和公用两个网络都要选关闭，只关一个等于没关。*

不想一直关着，可以把游戏目录加进「排除项」，只放过那一个文件夹——比关掉整个防护安全。但排除项要加文件夹，加单个 `.exe` 没用。

想留着杀毒软件的话，火绒或卡巴斯基装完同样要把游戏目录排除掉，否则照删不误。卡巴斯基的安装包在文末。

## 二、解压到纯英文路径

解压本身不难，难在路径。中文路径是「双击没反应」最常见的原因，而且不报任何错。

1. 压缩包先改名成英文。资源站为了区分版本，文件名常是中文，但解压前重命名不影响内容。
2. 右键压缩包：7-Zip 选「解压到当前位置」，WinRAR 选「解压到当前文件夹」。
3. 解压完检查一遍目录路径，确认里面没有中文。

```text
E:\zcyj\Worst Class Ever     可以
E:\游戏\Worst Class Ever      不行
```

空格没问题，中文不行。

解压软件不用买。系统自带的也能解压单个 zip，遇到分卷包和加密包就没辙了，7-Zip 和 WinRAR 的下载都在文末。

![纯英文目录示例](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/04-unzip-dir.png)

*示例目录：`Worst Class Ever.zip` 924,419 KB 和 `联机补丁.zip` 1,413 KB 放在同一个纯英文目录下。*

![7-Zip 解压到当前位置](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/05-unzip-menu.png)

*右键 → 7-Zip →「解压到当前位置」，不要选「解压到 "Worst Class Ever\"」，会多套一层文件夹。*

![解压完成后的根目录](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/06-unzipped-launcher.png)

*解压完成后，根目录里与文件夹同名的 `Worst Class Ever.exe`（651 KB）就是入口。*

少数游戏要跑别的启动器，这种情况资源里会附说明文档，按文档来。

## 三、覆盖联机补丁，不是安装

联机补丁没有安装程序，它的做法是替换：把补丁里和本体同名的文件盖过去，游戏启动时就会加载补丁版的代理文件。

1. 解压 `联机补丁.zip`，得到一个 `联机补丁` 文件夹。
2. 打开它，里面 11 个项目，其中 8 个和根目录同名：`winmm.dll`、`winmm.txt`、`SteamFix.ini`、`SteamFix64.dll`、`EpicFix.ini`、`EpicFix64.dll`、`direct64.dll`、`Worst Class Ever_Data`。
3. `Ctrl + A` 全选，`Ctrl + C` 复制。
4. 退回上一级目录，`Ctrl + V` 粘贴。
5. 弹窗写「目标包含 8 个同名文件」，选「替换目标中的文件」。

![联机补丁压缩包](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/07-patch-zip.png)

*`联机补丁.zip` 和本体在同一个根目录，同样解压到当前位置。*

![联机补丁文件夹内容](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/08-patch-files.png)

*`联机补丁` 文件夹里 11 个项目，8 个与根目录同名——这 8 个就是要被覆盖的。*

![替换或跳过文件弹窗](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/learn-game-install/09-replace-dialog.png)

*弹窗里选「替换目标中的文件」。选「跳过」等于什么都没做，游戏还是单机。*

顺序别反：先解压本体，再覆盖补丁。反过来的话，本体解压时同名文件会把补丁盖回去。

## 四、双击根目录里的 exe 启动

启动入口在根目录，不在任何子文件夹里。示例里是 `Worst Class Ever.exe`。

联机走 Steam：先开着 Steam 并登录，再双击 `.exe`，进游戏后从好友列表邀请。不要用校园网一类的局域网环境，联机补丁靠公网直连，这类网络经常连不上，换成手机热点试一次最快。

## 五、打不开时按这个顺序查

症状基本只有四种，按顺序排除，前两条能解决九成情况。

| 症状 | 多半是 | 怎么改 |
| --- | --- | --- |
| 双击没反应 | 路径里有中文 | 挪到 `E:\Games\` 这类纯英文路径，重新解压更保险 |
| 解压后文件变少 | 实时防护没关，或关完又开回去了 | 关防护重解压，或把游戏目录加进排除项 |
| 提示缺少 DLL | 补丁没覆盖 | 重做第三节，弹窗选「替换」不选「跳过」 |
| 联机进不去 | 校园网、局域网 | 换手机热点验证一次 |

装完把实时防护开回去，`winmm.dll` 这类文件大概率会被再隔离一次，游戏于是又打不开。要么接受防护一直关着，要么把游戏目录加进排除项——没有第三种更省事的做法。

## 附：工具下载

两个安装包已传本站 OSS，直接下；WinRAR 与火绒走官网。

| 工具 | 用途 | 下载 |
| --- | --- | --- |
| 7-Zip 26.06 x64 | 解压，分卷包和加密包都能开 | [下载 1.58 MB](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/learn-game/7z2606-x64.exe) |
| 卡巴斯基免费版 21.27.6.532 | 替代 Defender，装完需排除游戏目录 | [下载 6.71 MB](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/learn-game/kaspersky4win202121.27.6.532abczh-Hans_46411.exe) |
| WinRAR | 解压，装完会弹购买提示，忽略即可 | [官网](https://www.winrar.com.cn/download.htm) |
| 火绒 | 替代 Defender，装完需排除游戏目录 | [官网](https://www.huorong.cn/) |

两个直链包的 SHA-256：

```text
9b697f65ecc2d9b0152f5ee96d72dde522a7827690349d9307935dacf40f42ec  7z2606-x64.exe
58102a2db18da56082e764882482558f2e676f468bb655f7a2b5df9d916f9d7b  kaspersky4win202121.27.6.532abczh-Hans_46411.exe
```

7-Zip 那份是官方 x64 独立安装包，1,659,704 字节，未做改动。卡巴斯基那份是我在 2026-12-10 从官网免费版下载页取的，7,040,224 字节；官网随时会更新小版本，下载后请自行核对哈希。
