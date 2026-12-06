# 庭院对决 · Unity 工程（Yard Duel Unity Project）

这是「庭院对决」的 Unity 版本源码。它复用网站后端的同一个 WebSocket 房间服务
（`/ws/yardduel`），支持两人实时联机对战，使用 AI 生成的高分辨率像素精灵图。

> **重要**：本机未安装 Unity 编辑器，因此本工程**未在此环境编译或构建**。
> 你需要在自己的机器上用 Unity Hub 打开本目录，完成一次性场景绑定后构建 WebGL。

## 一、环境要求

- Unity 6000.x LTS（Unity 6）或 Unity 2022.3 LTS，安装 **WebGL Build Support** 模块。
- 后端服务已启动，且 WebSocket 端点 `/ws/yardduel` 可访问。

## 二、快速开始

1. Unity Hub → Open → 选择本目录 `unity/YardDuel`。
2. 等待导入完成。脚本位于 `Assets/Scripts`，精灵图位于 `Assets/Art/Sprites`。
3. 打开 `Assets/Scenes/Main.unity`（若为空场景，按第三节搭建）。
4. 构建：File → Build Settings → WebGL → Switch Platform → Build。

## 三、场景搭建（若场景为空）

1. 新建场景并保存为 `Assets/Scenes/Main.unity`。
2. 创建相机：Orthographic，Size 约 5，位置 `(0, 0, -10)`。
3. 创建两个 SpriteRenderer 对象，分别命名 `P1_Iron` / `P2_Bronze`：
   - 挂载 `FighterController`，slot 分别填 `0` / `1`。
   - 挂载 `SpriteAnimator`，`target` 指向自身的 SpriteRenderer。
   - 在 `SpriteAnimator` 面板中按命名绑定精灵：
     `iron-idle/walk/jump/light/heavy/guard/special/hurt` 给 P1，
     `bronze-*` 给 P2。精灵图均为透明背景、高 260px，导入时
     Texture Type = Sprite (2D and UI)，Pixels Per Unit 设为 26。
4. 创建 Canvas（UI），添加 Text 组件分别作为 hp/meter/timer/round/status，
   创建空物体挂 `GameManager`，在面板中绑定：
   - `p1` / `p2` 指向两名战士对象；
   - 各 Text 字段指向对应 UI 文本。
5. 创建 UI 按钮，在 OnClick 中调用：
   - 创建房间：`LobbyUI.CreateRoom()`
   - 加入房间：`LobbyUI.JoinRoom()`（输入框房间码）
   - 开始对战：`LobbyUI.StartGame()`
   - 再战：`LobbyUI.Rematch()`
   - 离开：`LobbyUI.Leave()`
6. 创建空物体挂 `NetClient`（DontDestroyOnLoad 自动处理）。

## 四、联机协议

与网页版共用一个服务端，消息格式为 JSON：

| 客户端 → 服务端 | 说明 |
| --- | --- |
| `create` / `join` / `start` | 房间创建、加入、房主开局 |
| `state` | 约 30Hz 上报自身位置、朝向、动作、气槽 |
| `hit` | 命中事件，服务端校验后权威结算血量 |
| `ko` / `rematch` / `leave` | 判负、再战、离房 |

| 服务端 → 客户端 | 说明 |
| --- | --- |
| `created` / `joined` / `lobby` | 房间状态 |
| `gameStart` / `round` | 回合开始（含 deadline） |
| `state` / `damage` | 对手状态与权威伤害 |
| `roundEnd` / `gameOver` | 回合结算与整场胜负 |

## 五、WebGL 网络注意事项

- `System.Net.WebSockets` 在 WebGL 下不可用。工程已提供
  `Assets/Plugins/WebGL/YardDuelSocket.jslib` 作为浏览器原生 WebSocket 的桥接，
  但 `NetClient` 默认走托管实现；若构建 WebGL 时连接失败，请在 `NetClient.Connect`
  中改用 `.jslib` 导出的 `YD_Connect` / `YD_Send` / `YD_Close`。
- 必须通过 HTTP(S) 提供服务（不能用 `file://` 打开），否则浏览器会拦截 WebSocket。
- 若前端站点为 HTTPS，WebSocket 地址须为 `wss://`，服务端需配置 TLS 或反向代理。

## 六、与网页版的关系

- 网页可运行版：`frontend/public/games/yard-duel/index.html`（零依赖，已验证联机）。
- 服务端：`server/src/main/java/cn/wenheblue/blog/game/YardDuelWebSocketHandler.java`。
- Unity 版：本目录。战斗数值、房间协议与网页版保持一致，便于两边互相验证。
