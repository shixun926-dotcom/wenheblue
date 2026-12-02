---
title: 排除项没失效？一次卡巴斯基拦截事件的日志溯源
slug: kaspersky-false-positive
lang: zh
date: 2026-12-02
category: tech
tags: [卡巴斯基, 误报, 排查, CrossDesk]
summary: 给一个程序加了排除项，弹窗照旧。翻到检测记录才发现，排的目录和它拦的文件根本不在同一个地方——一次从弹窗、加密配置到 SQLite 预写日志的完整溯源。
cover: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/kaspersky-false-positive-cover.webp
coverThumb: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/kaspersky-false-positive-thumb.webp
coverAlt: 卡巴斯基又误报了？一篇日志看懂排除项与真正原因
reprint: true
featured: true
---

弹窗第二次出现的时候，我的第一反应是设置没生效。

## 一、有一行字我跳过去了

提示框里写着「文件反病毒 · 检测到活动恶意软件」，位置是：

```
D:\D...\crossdesk-win-x64-v1.7.8-1-20261201.exe
```

我扫了一眼就去看威胁名了——`Exploit.Win32.BypassUAC.hhdg`，UAC 绕过利用。然后开始翻卡巴的设置。

那行路径被省略号截断了。我没展开。

排除项里躺着的，是 `D:\Conversation\CrossDesk`，装它的时候默认就装在那儿。

## 二、先试了三条走不通的路

想让机器自己改，比点鼠标快。

`avp.com` 就在安装目录里。直接调，返回 `Permission denied`——卡巴的自我防御不允许非授权进程碰它。

换个法子，用脚本提权再调。被工具的安全层拦下来了，理由是它会起解释器的子进程。

那就去看配置存在哪。注册表 `HKLM\...\AVP21.26\settings` 底下有 1088 个子键，全翻一遍，没有一条明文带 `D:\Conversation`。`ProgramData` 里那 1212 个候选文件，去掉报告库和隔离包之后逐个按 UTF-16 解，只有检测日志里出现过 CrossDesk，配置本身是加密的。

三条路全堵。界面成了唯一入口。

这个结论是对的，但它当时没回答我的问题——为什么加了排除项还弹。

## 三、证据在日志里，不在设置里

卡巴的报告库 `report.rpt` 是加密的，直接读是一堆乱码。但同一个目录下，`Data\detects.db-wal` 是 SQLite 的预写日志，明文。

按 UTF-16 解出来，命中三条记录：

| 被拦截的文件 | 备注 |
| --- | --- |
| `D:\Downloads\crossdesk-win-x64-v1.7.8-1-20261201.exe` | 弹窗报的就是它 |
| `D:\ProjectTool\WorkBuddy\...\downloads\crossdesk\crossdesk-win-x64-v1.7.8-1-20261201.exe` | 同一个包的另一份副本 |
| `C:\Users\...\AppData\Local\mod-box-updater\installer.exe` | 另一个软件，无关 |

三条里，没有一条在 `D:\Conversation\CrossDesk` 下面。

问题到这里就结束了。不是排除项没生效，是排除的路径压根不覆盖命中的文件。

## 四、还有两件事，让它反复出现

**一是「检测到活动恶意软件」不是普通拦截。**

普通的文件拦截写的是「已阻止」，给个提示就完事。这个措辞的意思是：它认为有个进程正带着这个威胁在跑，所以按钮只给了「清除并重启计算机」。

当时 CrossDesk 确实在跑——主进程、系统服务、会话助手，三个都在。命中的是内存层。这种处置流程不会因为事后补一条排除项就撤销：排除项管的是「下一次扫到」，管不了「这一次已经排进队列」。

**二是这些文件没有签名。**

能读到的三个可执行文件，签名状态全是 `NotSigned`。至于 `D:\Downloads` 里那个被占用的安装包，连哈希都取不出来——但同一份文件的另一份副本在 `WorkBuddy` 目录下，读得到，也没有签名。

安装包要管理员权限注册服务，又没有任何代码签名，启发式就给了个 UAC 绕过的判定。

代价是每个新版本的安装包，哈希一变，重新命中一次。所以拿单文件去排，治不了根。

## 五、顺带的一处

同一份日志里还有 `mod-box-updater\installer.exe`。

跟 CrossDesk 没关系。另一款软件的更新器，也在这份命中列表里。

它的签名状态和具体用途我没去查，不在这次要解决的范围内。但它说明一件事：这类判定在这台机器上不止一例，CrossDesk 并没有被特殊对待。

## 六、改法

排除项从「一个目录」改成三条，威胁类型全部留空：

```
D:\Conversation\CrossDesk
D:\Downloads\crossdesk-win-x64-*.exe
D:\ProjectTool\WorkBuddy\...\downloads\crossdesk\crossdesk-win-x64-*.exe
```

然后单独加受信任的应用程序，五个都加上，勾「不监控应用程序活动」。

威胁名那一栏为什么要留空——如果填 `Exploit.Win32.BypassUAC.*`，等于把全系统这一类检测一起放过。为一个程序开这么大的口子，不值。

## 七、安装包可以删，但删不干净问题

19.27 MB。卸载走安装目录里的 `uninstall.exe`，升级走 updater 在线下载，都不会回头找它。唯一损失是回滚能力，所以挪到备份目录比直接删稳一点。

但要说清楚：删掉只消掉了「文件命中」这一层。程序本身没有签名，运行时那层行为检测还在，受信任应用程序该配还得配。

另外那文件当时被独占占用。占用者就是卡巴——弹窗挂着，它扣着文件等人处置。

## 八、剩下的

三条：

- 排查方向错的时候，先看证据源，别反复看设置页。设置页只能回答「我设了什么」，回答不了「它拦了什么」。
- 提示里那个被截断的路径，值得点开看全。我第一次就跳过了它。
- 对没有签名的程序，排除规则要按版本迭代写（目录或掩码），别按单文件写。

配完重启 CrossDesk，去「更多工具 → 报告」里看有没有新记录。没有就是好了。

排除项从头到尾没加错。我只是花了一个小时确认自己没加错，而第一次就该去读日志。

## 附：安装包下载

文中反复出现的安装包是 CrossDesk v1.7.8-1（2026-12-01 构建），两个平台的原包放在下面，供复现同一条检测记录使用。

| 平台 | 大小 | 下载 |
| --- | --- | --- |
| Windows x64 | 19.3 MB | [下载安装包](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/crossdesk/CrossDesk-v1.7.8-1-win-x64-setup.exe) |
| Android arm64 | 28.3 MB | [下载安装包](https://wenheblue.cn/downloads/crossdesk-android-arm64-v1.7.8-1-20261201.apk) |

两个包的文件名与 SHA-256：

```
6e3961ec08285e50a514906102b2ab2d2e43547aafece85001b2f2a43a78f643  CrossDesk-v1.7.8-1-win-x64-setup.exe
b998c6a9b66ea3258ed5dbec901f092f27fbff2e468af80d0e40b5c0a1dc1c1a  crossdesk-android-arm64-v1.7.8-1-20261201.apk
```

两点说明：

- Windows 包就是被 `Exploit.Win32.BypassUAC.hhdg` 命中的那一份。下载后大概率会再触发同一条检测——这正是文里要解决的问题，不是包本身坏了。
- 两个包都没有代码签名，这也是启发式给出 UAC 绕过判定的原因之一。装机前请自行核对哈希；不放心的话，只当复现材料看，别装。

