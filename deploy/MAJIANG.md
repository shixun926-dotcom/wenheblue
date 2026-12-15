# 长颈麻将房间服务

本地在 frontend 运行 npm ci 后，npm run dev 或构建后的 npm run preview 会自动挂载 /majiang-ws。

线上保留现有网站 dist 部署流程，另部署一个 Node.js 20+ 单实例。示例使用 www-data 和 /usr/bin/node，按服务器实际路径调整。

1. 将 frontend 下的 package.json、package-lock.json、scripts/majiang.mjs、public/games/majiang/game.js 和同目录 rules.js 按原结构同步到 /var/www/wenheblue/frontend。进入该目录运行 npm ci --omit=dev --ignore-scripts。
2. 安装 deploy/majiang.service 到 /etc/systemd/system/，运行 systemctl daemon-reload 和 systemctl enable --now majiang。更新游戏逻辑后用 systemctl restart majiang。
3. 将对应 Nginx 配置中的 location = /majiang-ws 合并到站点，运行 nginx -t 通过后再执行 systemctl reload nginx。服务只监听 127.0.0.1:3096。
4. 两个浏览器分别创建房间和输入六位房间号加入，核对人数，点击电脑补位并开局。

房间和座位保存在进程内存中，重启会结束现有牌局。仅分享给希望邀请的人，知道号码的人可在开局前加入。断线后原标签页可在两分钟内恢复座位。
