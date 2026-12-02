# 留言实时通道（WebSocket）实现说明

本文说明 `/ws/comments` 端点的协议、配置项、验证步骤与已知边界。实现目标是让已打开留言板或文章评论页的浏览者无需刷新即可看到新留言，并在管理端下架后同步移除。

## 一、实现结构与职责边界

服务端采用 Spring 领域事件解耦：`CommentService` 只负责在写入成功后发布事件，`CommentWebSocketHandler` 订阅事件并广播。业务层不持有任何连接会话。

| 层 | 文件 | 职责 |
| --- | --- | --- |
| 事件 | `server/.../ws/CommentCreatedEvent.java` | 留言入库并公开后发布 |
| 事件 | `server/.../ws/CommentVisibilityChangedEvent.java` | 管理端审核状态变化后发布 |
| 通道 | `server/.../ws/CommentWebSocketHandler.java` | 连接、订阅、心跳、广播、异常与日志 |
| 配置 | `server/.../config/WebSocketConfig.java` | 注册 `/ws/comments` 并限制来源 |
| 配置 | `server/.../config/BlogProperties.java` | 新增 `blog.websocket.*` 属性 |
| 业务 | `server/.../service/CommentService.java` | `create()` / `moderate()` 发布事件 |
| 客户端 | `frontend/src/lib/commentSocket.ts` | 连接、订阅、心跳、重连、消息分发 |
| 界面 | `frontend/src/components/GuestbookBoard.vue` | 留言板增量合并，不重放提交动画 |
| 界面 | `frontend/src/components/CommentSection.vue` | 文章评论增量合并，按 id 去重 |

## 二、消息协议

所有帧均为 JSON 文本，字段 `type` 决定语义，`requestId` 由客户端生成并原样回传，便于跨端追踪一次订阅或指令。

### 2.1 客户端发往服务端

| type | 字段 | 说明 |
| --- | --- | --- |
| `subscribe` | `pageKey`、`lang`、`requestId` | 订阅某个页面的留言事件；`lang` 仅接受 `zh` / `en`，其他值按 `zh` 处理 |
| `unsubscribe` | `pageKey`、`lang`、`requestId` | 取消订阅 |
| `ping` | `ts`、`requestId` | 客户端心跳，服务端回 `pong` |
| `pong` | — | 服务端心跳的应答 |

### 2.2 服务端发往客户端

| type | 字段 | 说明 |
| --- | --- | --- |
| `connected` | `heartbeatIntervalMs`、`serverTime` | 握手完成后立即下发心跳周期 |
| `subscribed` / `unsubscribed` | `pageKey`、`lang` 或 `key`、`requestId` | 订阅操作确认 |
| `ping` | `ts` | 服务端心跳，客户端必须回 `pong` |
| `comment_added` | `seq`、`comment` | 新留言或恢复可见，`seq` 为留言 id |
| `comment_removed` | `seq`、`id`、`pageKey`、`lang` | 留言被下架 |
| `error` | `code`、`message`、`requestId` | 协议或处理错误 |

### 2.3 错误码

| 码 | 含义 |
| --- | --- |
| 4001 | JSON 格式错误 |
| 4002 | 未知指令 |
| 4003 | `pageKey` 不合法 |
| 4004 | 订阅数量超过上限 |
| 4005 | 单帧超过 4096 字符 |
| 5001 | 服务端内部错误 |

服务端日志统一输出 `session`、订阅键、事件标识与投递数，例如 `comment ws broadcast trace=created:12 key=guestbook|zh delivered=2`，可与客户端 `requestId` 配合定位问题。

## 三、必要配置项

### 3.1 应用配置

`application.yml` 已给出默认值，`application-prod.yml` 覆盖为生产白名单。部署时按实际域名调整：

```yaml
blog:
  websocket:
    allowed-origins:
      - https://wenheblue.cn
      - https://www.wenheblue.cn
      - https://123.57.251.139
    heartbeat-interval-ms: 30000
    heartbeat-timeout-ms: 90000
    max-subscriptions: 20
```

| 项 | 作用 | 调整建议 |
| --- | --- | --- |
| `allowed-origins` | WebSocket 握手来源白名单 | 生产只保留正式域名与过渡期 IP，去掉 localhost |
| `heartbeat-interval-ms` | 服务端 ping 周期 | 需小于反向代理的读写超时；Nginx 当前为 3600s，余量充足 |
| `heartbeat-timeout-ms` | 连续无应答判定失联的时长 | 应大于心跳周期的 2 倍，避免误杀 |
| `max-subscriptions` | 单个连接可订阅的页面数 | 防止恶意客户端无限订阅 |

### 3.2 代理配置

生产 Nginx 的 `/ws/` 块已包含协议升级与 3600s 超时，**无需新增配置**：

```nginx
location /ws/ {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 3600s;
}
```

开发 Vite 的 `server.proxy` / `preview.proxy` 均已配置 `/ws` 且 `ws: true`，同样无需改动。

## 四、验证步骤

### 4.1 编译

```bash
mvn -q -f server/pom.xml -DskipTests package
npm --prefix frontend run build
```

### 4.2 服务端协议联调

使用内存数据库启动服务，避免污染本地数据：

```bash
mvn -f server/pom.xml spring-boot:run \
  '-Dspring-boot.run.arguments=--spring.datasource.url=jdbc:h2:mem:wstest;MODE=MySQL;DATABASE_TO_LOWER=TRUE'
```

用 Node 22 的原生 WebSocket 客户端连接并订阅，再调用创建接口，应依次收到 `connected`、`subscribed`、`comment_added`：

```javascript
const ws = new WebSocket('ws://127.0.0.1:8080/ws/comments', {
  headers: { Origin: 'http://localhost:5173' }
})
ws.onmessage = (e) => console.log(JSON.parse(e.data))
ws.onopen = () => ws.send(JSON.stringify({
  type: 'subscribe', pageKey: 'guestbook', lang: 'zh', requestId: 'smoke-1'
}))
```

随后 `POST /api/comments` 提交一条留言，观察是否收到 `comment_added`。再调用 `POST /api/admin/comments/{id}/reject`（请求头 `X-Admin-Token`），应收到 `comment_removed`。

注意：创建接口有每 IP 10 分钟 3 次的限流，连续联调时留意 `4290` 响应。

### 4.3 浏览器验证

1. 启动后端，前端执行 `npm run dev`。
2. 打开两个标签页访问留言板；在两个页面中分别确认浏览器控制台无 `[comments/ws]` 警告。
3. 在 A 页提交留言，B 页应在 1 秒内静默出现新便签，且 B 页正在编辑的草稿不被清空。
4. 在 A 页提交时，A 页仍只播放一次撕下/飞行/钉固动画，不会出现重复便签。
5. 停止再启动后端，观察客户端自动重连；重连成功后列表与服务端一致。
6. 打开文章详情页，确认评论区同样收到对应 `pageKey` 的事件，中文页面不会混入英文留言。

## 五、已知边界

- **单实例广播**：会话集合保存在 JVM 内存，多副本部署时会出现部分用户收不到事件。扩展前需引入 Redis 发布订阅或消息中间件做跨实例扇出。
- **无用户鉴权**：留言是公开内容，订阅仅做来源白名单校验；如需按用户过滤，需增加令牌并在 `subscribe` 中校验。
- **补洞粒度**：重连后通过重新拉取列表（最多 50 条）补齐缺口，超出分页范围的历史事件不补。
- **静默丢弃不广播**：命中蜜罐或提交过快的请求返回 `dropped`，不会发出 `comment_added`。
- **每个组件一条连接**：留言板页与文章评论页各自建立连接，属于预期行为；连接数等于同时打开的相关页面数。
- **回滚方式**：前端移除两个组件中的 `startLive()` 调用即可退回"仅首屏加载"行为；后端端点保留不影响 REST 接口。

## 六、本次验证结果

在本机 H2 内存库完成以下验证，均通过：

- 后端 Maven 编译、前端 `npm run build` 无错误。
- 握手后收到 `connected` 与 `subscribed`，`requestId` 正确回传。
- 创建留言后收到 `comment_added`，负载含完整 `CommentView`（含 `createdAt`）。
- 管理端 `reject` 后收到 `comment_removed`。
- 非法 JSON 返回 4001，未知指令返回 4002，`ping` 正确返回 `pong`。

联调过程中发现并修复了一个序列化缺陷：自建 `ObjectMapper` 未注册 Java 8 时间模块，导致 `createdAt` 序列化失败；现改为注入 Spring 容器提供的 `ObjectMapper`，与 REST 接口保持同一序列化配置。
