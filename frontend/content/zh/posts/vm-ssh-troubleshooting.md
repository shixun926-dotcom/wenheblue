---
title: 虚拟机 SSH 连不上？一次 ens33 网卡未启用的排查
slug: vm-ssh-troubleshooting
lang: zh
date: 2026-12-06
category: tech
tags: [SSH, VMware, Ubuntu, Netplan, 排查]
summary: SSH 连虚拟机只报 Connection timed out，Ping 不通、ARP 里也没有那台机器。进控制台一看，ens33 网卡是 DOWN，DHCP 租约早在 12-01 就过期——虚拟机开着机，却根本没拿到 IP。启用网卡、补上 Netplan 配置再重启，连接恢复。
cover: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/vm-ssh-troubleshooting-cover.webp
coverThumb: https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/vm-ssh-troubleshooting-thumb.webp
coverAlt: 虚拟机 SSH 连接故障排查记录：从超时到恢复，一步步解决
featured: true
---

MobaXterm 里那条 `Connection timed out` 已经重复了好几次。我一开始以为 SSH 服务没起来。

## 一、超时和拒绝是两回事

日志里只有两行有效信息：

```text
Network error: Connection timed out
Session stopped
```

这不是「连接被拒绝」，也不是「认证失败」。拒绝意味着主机在线、端口关着；认证失败意味着服务收到了请求。超时发生在连接建立之前——客户端发出的包没有任何回应。

所以排查方向先定下来：看网络，不看 SSH 配置。

## 二、宿主机这边没有那台机器

从 Windows 宿主机侧按顺序查了一遍：

| 检查项 | 结果 | 结论 |
| --- | --- | --- |
| VMnet8 / NAT / DHCP 服务 | `192.168.234.1/24`，服务运行中 | 宿主机网络正常 |
| 从 VMnet8 直连 `.128:22` | 超时 | 目标主机无响应 |
| Ping / ARP 表 | Ping 失败，ARP 中无 `.128` | NAT 网段上没这个主机 |
| DHCP 租约文件 | `.128` 的租约 12-01 过期，开机后无新租约 | 客户机没发起请求 |
| 虚拟机进程 | `vmware-vmx` 于 21:32:53 启动 | 虚拟机确实开机了 |

这里的关键矛盾是：虚拟机进程在跑，但租约文件没有新条目。开机和入网是两件事，后者没发生。

## 三、进控制台才看到网卡是 DOWN

宿主机能做的到此为止。进 VMware 控制台执行 `ip a`：

```text
2: ens33: <BROADCAST,MULTICAST> mtu 1500 qdisc noop state DOWN
    link/ether 00:0c:29:db:ea:7b
```

`ens33` 处于管理员性 `DOWN` 状态，没有 IP 地址。MAC 与 VMware 配置一致，说明找对了网卡。

根因到这里就清楚了：客户机网卡开机未启用，没拿到 IP，宿主机在 NAT 网段上自然找不到它。**与 SSH 服务、账号密码无关。**

配置里还有一处次要因素：`cleanShutdown = FALSE`，上次是非正常关机。

## 四、临时恢复只要两条命令

```bash
sudo ip link set ens33 up       # 启用网卡
sudo dhclient -v ens33          # 请求 IP，拿到 192.168.234.128
```

执行完，宿主机侧立刻能连上。但这两条命令只改当前运行状态，重启后会回到 `DOWN`。

## 五、不改配置，重启还会复发

永久修复用 Netplan，把 DHCP 写进持久化配置：

```bash
sudo -i
rm -f /etc/netplan/*.yaml
cat > /etc/netplan/01-network.yaml << 'EOF'
network:
  version: 2
  renderer: networkd
  ethernets:
    ens33:
      dhcp4: true
      optional: true
EOF
chmod 600 /etc/netplan/01-network.yaml
netplan apply
exit
sudo reboot
```

`optional: true` 让系统在 DHCP 尚未返回时也不阻塞启动。权限设成 `600` 是 Netplan 的要求，配置里包含网络参数，不该全局可读。

代价是要重启一次。但只做临时恢复、不落配置，下次开机必然重来一遍——这一步省不掉。

## 六、验证：TCP 通了，ICMP 还是不通

重启后从宿主机验证：

```powershell
Test-NetConnection 192.168.234.128 -Port 22
```

返回 `TcpTestSucceeded: True`，走 VMnet8 接口。ARP 表里恢复 `.128` 条目，DHCP 租约文件自动生成新租约——开机自动获取 IP 已经生效。MobaXterm 重连成功。

有一处遗留：`PingSucceeded: False`。客户机的 ICMP 被防火墙过滤，不影响 SSH。重启瞬间 MobaXterm 报的 `Remote side unexpectedly closed network connection` 也是正常断连，不是新的故障。

## 七、下次先查哪一层

排查顺序按这次的实际路径倒过来写：

1. `Connection timed out` 先查网络连通性（网卡状态、IP、ARP），不是先查 SSH 配置和凭据。
2. 宿主机网络 → 虚拟网卡与服务 → 客户机网卡与 IP → 端口与服务，一层一层往下走。
3. 临时修复之后，同步修正持久化配置并重启验证，否则问题会复发。

下次遇到同样的超时，先在 VMware 控制台敲一条 `ip a`，再看 SSH 配置。

## 附：SSH 客户端安装包

文中用的是 MobaXterm。这里附一份 Windows x64 的 FinalShell 安装包（2026-12-06 文件，64.2 MB），手边没有 SSH 客户端时可以直接用。故障本身与客户端无关，任何 SSH 工具都能复现和验证连接。

| 平台 | 大小 | 下载 |
| --- | --- | --- |
| Windows x64 | 64.2 MB | [下载安装包](https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/finalshell/FinalShell-win-x64-20261206.exe) |

SHA-256：

```text
e1c3742dfc7a13f6cd642699e3dc7ea9bed906ef65813a9e768558d0fde0ea1b  FinalShell-win-x64-20261206.exe
```
