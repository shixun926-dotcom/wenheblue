## 目录

- [[#一、服务器端部署]]
- [[#二、前端部署]]
- [[#三、Docker Compose]]
- [[#四、复习速查表]]

---

## 一、服务器端部署

**本章目录**

- [[#1.1 容器化部署的思路]]
- [[#1.2 编写后端 Dockerfile]]
- [[#1.3 构建镜像并启动容器]]
- [[#1.4 验证与常见错误]]

### 1.1 容器化部署的思路

本篇的「服务器端」指后端服务。《三、Linux(三)》介绍的是在服务器上直接安装 JDK 后运行 jar；容器化部署则把 JDK 与应用一起打包进镜像，服务器只需安装 Docker。

| 维度 | 直接运行 jar | 容器运行后端 |
| --- | --- | --- |
| 运行环境 | 服务器安装 JDK 并配置环境变量 | JDK 固化在镜像中 |
| 启动方式 | `nohup java -jar app.jar &` | `docker run` 或 Compose |
| 配置传入 | 修改服务器上的配置文件 | 环境变量或挂载配置文件 |
| 日志位置 | 服务器上的日志文件 | 容器标准输出与挂载目录 |
| 回滚方式 | 替换 jar 文件 | 切换镜像标签 |
| 依赖服务 | 本机安装 MySQL | 同一 Docker 网络中的 MySQL 容器 |

结论：容器化把「环境差异」从部署步骤里移除，代价是多了镜像构建与容器网络两个概念。

### 1.2 编写后端 Dockerfile

后端项目先在本地打包为可执行 jar，再由 Dockerfile 复制进镜像。

```bash
mvn clean package -DskipTests
ls -lh target/demo.jar
```

```dockerfile
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY target/demo.jar app.jar
EXPOSE 8080
ENV TZ=Asia/Shanghai
ENTRYPOINT ["java", "-jar", "app.jar"]
```

- 基础镜像选 JRE 而非 JDK：运行 jar 只需运行时，镜像体积更小；版本须与项目编译版本一致
- `COPY` 的路径相对于构建上下文，本地打包命令与 Dockerfile 必须放在同一项目根目录
- `ENTRYPOINT` 用数组形式，Java 进程直接成为容器主进程，能收到 `docker stop` 的停止信号
- 项目根目录放置 `.dockerignore`，排除 `.git`、`target` 中的无关产物与本地配置文件

> [!warning] 不要再把数据库密码写进镜像
镜像分层可被任意查看，密码写进 `COPY` 的文件或 `ENV` 都会随镜像分发。应在运行时通过环境变量或挂载文件传入。

### 1.3 构建镜像并启动容器

完整步骤为「上传 jar → 构建镜像 → 准备网络 → 启动容器」。

```bash
mkdir -p /opt/app/demo/logs
scp target/demo.jar root@服务器IP:/opt/app/demo/
cd /opt/app/demo

docker network create appnet 2>/dev/null || true
docker build -t demo-backend:1.0 .

docker run -d --name demo-api \
  --restart unless-stopped \
  --network appnet \
  -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=prod \
  -v /opt/app/demo/logs:/app/logs \
  demo-backend:1.0
```

- `--restart unless-stopped` 让容器在异常退出或服务器重启后自动拉起，手动停止的容器不会重启
- `--network appnet` 使用《五、Docker(二)》中的自定义网络，容器之间可用名称互访
- `-e` 传入的参数优先级高于应用配置文件，属性名须与 Spring Boot 的宽松绑定规则对应
- `-v` 把日志目录挂到宿主机，删除容器后日志仍保留

> [!warning] 容器内没有 127.0.0.1 上的数据库
后端容器中的 `127.0.0.1` 指向容器自己。连接同网络的 MySQL 容器时，JDBC 地址应写容器名，例如 `jdbc:mysql://demo-mysql:3306/appdb`。这是容器化部署最常见的连接失败原因。

### 1.4 验证与常见错误

启动后立即验证「容器状态、启动日志、业务接口」三项，避免服务未就绪就继续部署前端。

```bash
docker ps
docker logs -f demo-api
curl -i http://127.0.0.1:8080/actuator/health
```

> [!note] 健康检查端点需要引入依赖
未引入 Spring Boot Actuator 并暴露 health 端点时，上述地址返回 404 属正常现象，可改用实际业务接口验证。

| 现象 | 根因 | 处理手段 |
| --- | --- | --- |
| 容器反复重启 | 主进程启动后退出 | 用 `docker logs` 查看异常堆栈 |
| 报数据库连接拒绝 | JDBC 地址写成 `127.0.0.1` | 改为同网络中的 MySQL 容器名 |
| 端口映射失败 | 宿主机 8080 被占用 | 用 `ss -lntp` 定位进程 |
| 环境变量未生效 | 属性名拼写错误 | 用 `docker exec demo-api printenv` 核对 |
| 运行的是旧镜像 | 同名标签未重新构建 | 确认 `docker build` 已执行且版本标签已更新 |

---

## 二、前端部署

**本章目录**

- [[#2.1 两种部署方式]]
- [[#2.2 构建前端资源]]
- [[#2.3 容器内的 Nginx 配置]]
- [[#2.4 启动前端容器]]
- [[#2.5 验证与常见错误]]

### 2.1 两种部署方式

前端产物是静态文件，用 Nginx 容器托管。文件可以挂载进去，也可以直接构建进镜像。

| 方式 | 做法 | 优势 | 代价 |
| --- | --- | --- | --- |
| 挂载静态目录 | Nginx 容器加 `-v` 指向 `dist` | 更新前端无需重建镜像 | 依赖宿主机目录与权限 |
| 构建进镜像 | 用 Dockerfile 复制 `dist` | 镜像自包含，便于分发 | 每次变更都要重建镜像 |

结论：开发调试与频繁更新时用挂载；交付固定版本时用镜像。下文以挂载方式为主。

### 2.2 构建前端资源

构建仍在本机完成，服务器不安装 Node.js。

```bash
npm install
npm run build
ls dist
scp -r dist/* root@服务器IP:/opt/app/frontend/
```

- `dist` 目录由构建工具生成，上传前确认 `index.html` 与资源目录都在其中
- 挂载到容器后，Nginx 工作进程需要对这些文件具有读权限
- 文件名大小写按 Linux 规则严格匹配，本地 Windows 构建时要核对引用路径

### 2.3 容器内的 Nginx 配置

把站点配置作为单独文件挂载，便于在不重建镜像的情况下调整路由。

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://demo-api:8080/;
    }
}
```

- `try_files` 解决 Vue history 路由刷新 404 的问题；hash 路由模式不需要这一行
- `proxy_pass` 使用后端容器名 `demo-api`，而非 `127.0.0.1`；两者必须位于同一 Docker 网络
- `proxy_pass` 末尾的斜杠会去掉 `/api` 前缀，后端实际收到的是 `/user` 之类的路径

> [!note] 与非容器部署的关键差异
《三、Linux(三)》中 Nginx 与 jar 都在宿主机上，接口转发写 `http://127.0.0.1:8080/`。容器化后两者是独立网络命名空间，必须写容器名并共享同一网络。

### 2.4 启动前端容器

```bash
docker run -d --name demo-web \
  --restart unless-stopped \
  --network appnet \
  -p 80:80 \
  -v /opt/app/frontend:/usr/share/nginx/html:ro \
  -v /opt/app/nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  nginx:1.25
```

- 静态目录与配置文件都以 `:ro` 只读挂载，避免容器内的误写污染宿主机文件
- `-p 80:80` 把宿主机 80 端口映射到容器；云服务器还需在安全组放行 80
- 若选择构建进镜像，Dockerfile 只需两行：`FROM nginx:1.25` 与 `COPY dist/ /usr/share/nginx/html/`，再复制站点配置

### 2.5 验证与常见错误

```bash
docker logs -f demo-web
curl -I http://127.0.0.1/
```

| 现象 | 根因 | 处理手段 |
| --- | --- | --- |
| 页面刷新后 404 | 缺少 history 路由回退 | 在 `location /` 中加入 `try_files` |
| 接口返回 502 | 后端名无法解析或后端未启动 | 确认同网络且后端容器运行 |
| 静态文件返回 403 | 宿主目录权限或 SELinux 限制 | 调整属主与读权限 |
| 配置改了没生效 | Nginx 未重新加载配置 | 在容器内执行 `nginx -t` 后 `nginx -s reload` |

> [!tip] 不重启容器也能加载新配置
执行 `docker exec demo-web nginx -t && docker exec demo-web nginx -s reload`。语法校验通过再重载，可避免把错误配置加载到运行中的服务。

---

## 三、Docker Compose

**本章目录**

- [[#3.1 Compose 是什么]]
- [[#3.2 配置文件结构]]
- [[#3.3 部署步骤]]
- [[#3.4 常用命令]]
- [[#3.5 更新与回滚]]
- [[#3.6 易错点]]

### 3.1 Compose 是什么

Docker Compose 是用一个 YAML 文件定义多个容器的工具。前两章用多条 `docker run` 完成的后端、前端与数据库部署，可以集中写进一个配置文件统一管理。

```mermaid
flowchart LR
    U[浏览器] --> W[demo-web 容器]
    W -->|/api/ 反向代理| A[demo-api 容器]
    A -->|JDBC| D[(demo-mysql 容器)]
    W --- V1[前端目录挂载]
    D --- V2[数据库数据卷]
```

- 配置文件默认名为 `compose.yaml` 或 `compose.yml`，`docker-compose.yml` 也兼容
- `docker compose` 是 Docker v2 插件形式，`docker-compose` 是旧版独立命令；新环境优先使用前者
- 顶层由 `services`、`networks`、`volumes` 三部分组成，分别定义容器、网络与持久数据

### 3.2 配置文件结构

下面把本章的前端、后端与 MySQL 写进同一份配置，并通过 `.env` 存放密码。

```yaml
services:
  demo-api:
    image: demo-backend:1.0
    container_name: demo-api
    restart: unless-stopped
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:mysql://demo-mysql:3306/appdb?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
      SPRING_DATASOURCE_USERNAME: app
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
    ports:
      - "8080:8080"
    volumes:
      - ./logs:/app/logs
    depends_on:
      - demo-mysql
    networks:
      - appnet

  demo-web:
    image: nginx:1.25
    container_name: demo-web
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./frontend:/usr/share/nginx/html:ro
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - demo-api
    networks:
      - appnet

  demo-mysql:
    image: mysql:8.0
    container_name: demo-mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: appdb
      MYSQL_USER: app
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - mysql-data:/var/lib/mysql
    networks:
      - appnet

networks:
  appnet:
    driver: bridge

volumes:
  mysql-data:
```

同级目录的 `.env` 文件内容如下，变量名与 `compose.yaml` 中的占位符一一对应。

```text
MYSQL_ROOT_PASSWORD=替换为强密码
DB_PASSWORD=替换为强密码
```

- 端口一律加引号：YAML 会把裸写的 `80:80` 解析为数字加字符串，引号可避免歧义
- `depends_on` 只保证启动顺序，不等待数据库真正就绪；应用侧仍需重试或配置健康检查
- 若要在本机构建后端镜像，把 `image` 改为 `build: ./backend`，或在保留 `image` 的同时增加 `build` 字段
- `container_name` 固定了容器名，便于排查但无法横向扩展；需要多实例时应删除该项

> [!warning] 模板里的密码占位符不是加密
`.env` 是明文文件，应限制读取权限并排除出版本库。生产环境更稳妥的做法是使用密钥管理机制注入。

### 3.3 部署步骤

Compose 部署遵循「准备文件 → 校验 → 启动 → 验证」四步。

1. 创建部署目录，放入 `compose.yaml`、`.env`、`frontend`、`nginx/nginx.conf` 与后端镜像
2. 在部署目录执行 `docker compose config`，确认变量替换与配置展开符合预期
3. 按需执行 `docker compose pull` 拉取镜像，或 `docker compose build` 构建本地镜像
4. 执行 `docker compose up -d` 后台启动全部服务
5. 用 `docker compose ps` 查看状态，用 `docker compose logs -f` 跟踪日志
6. 从浏览器与另一台机器分别验证前端页面和接口访问

```bash
mkdir -p /opt/demo/{frontend,nginx,logs}
cd /opt/demo
docker compose config
docker compose pull
docker compose up -d
docker compose ps
```

### 3.4 常用命令

Compose 命令必须在配置文件所在目录执行，也可用 `-f` 指定文件路径。

| 命令 | 作用 |
| --- | --- |
| `docker compose up -d` | 按配置创建并后台启动服务 |
| `docker compose up -d --build` | 重建镜像后启动 |
| `docker compose down` | 停止并删除容器与网络，保留数据卷 |
| `docker compose down -v` | 同时删除数据卷，数据不可恢复 |
| `docker compose ps` | 查看各服务状态与端口 |
| `docker compose logs -f` | 跟踪全部服务日志 |
| `docker compose logs -f demo-api` | 只跟踪指定服务 |
| `docker compose restart demo-api` | 重启指定服务 |
| `docker compose stop` / `docker compose start` | 停止或启动服务，不删除容器 |
| `docker compose pull` | 拉取配置中声明的镜像 |
| `docker compose build` | 构建配置中声明的镜像 |
| `docker compose config` | 校验并显示展开后的配置 |
| `docker compose exec demo-api sh` | 进入指定服务容器 |
| `docker compose images` | 查看服务使用的镜像 |

- `down` 与 `stop` 的差别是是否删除容器；只是临时暂停用 `stop`
- 同一台机器部署多套环境时可用 `-p 项目名` 隔离，避免容器与网络名称冲突

### 3.5 更新与回滚

版本可追溯是 Compose 部署的主要收益，前提是使用明确的镜像标签。

- 更新：把配置中的标签改为新版本 → `docker compose pull` → `docker compose up -d`
- 回滚：把标签改回旧版本 → 再次 `up -d`；数据卷不会被改动
- 仅重建本地代码时用 `docker compose up -d --build`；标签未变但需强制替换容器时可加 `--force-recreate`
- 不要把数据库镜像与业务镜像一起升级到未经验证的新版本，避免回滚范围扩大

> [!note] 等待依赖就绪
`depends_on` 只保证启动顺序。MySQL 容器已创建不等于可以接受连接，后端应配置启动重试，或为数据库添加 `healthcheck` 并让依赖条件等待 `service_healthy`。

### 3.6 易错点

| 现象 | 根因 | 处理手段 |
| --- | --- | --- |
| 容器名已被占用 | 固定 `container_name` 与旧容器冲突 | 先 `docker compose down` 或改名 |
| 环境变量呈空值 | 命令执行目录不对或 `.env` 变量名拼错 | 用 `docker compose config` 核对 |
| 服务间访问失败 | 配置里写了 `127.0.0.1` | 改用服务名并确保同一网络 |
| 升级后数据不见 | 执行了 `docker compose down -v` | 从备份恢复，日常避免带 `-v` |
| 改了文件但容器未更新 | 配置未变时 Compose 不重建容器 | 使用 `--build` 或 `--force-recreate` |
| 端口映射失败 | 宿主机端口被其他服务占用 | 用 `ss -lntp` 定位并调整端口 |

---

## 四、复习速查表

**本章目录**

- [[#4.1 部署流程速查]]
- [[#4.2 自测问题]]

### 4.1 部署流程速查

按「后端 → 前端 → 编排」顺序记忆三条主流程。

| 阶段 | 核心命令 | 要点 |
| --- | --- | --- |
| 后端打包 | `mvn clean package -DskipTests` | 得到可执行 jar |
| 后端镜像 | `docker build -t demo-backend:1.0 .` | 基础镜像版本与项目一致 |
| 后端容器 | `docker run --network appnet -p 8080:8080 demo-backend:1.0` | 数据库地址写容器名 |
| 前端打包 | `npm run build` | 生成 dist 目录 |
| 前端容器 | `docker run --network appnet -p 80:80 -v 目录:目标:ro nginx:1.25` | 配置转发到后端容器名 |
| 编排校验 | `docker compose config` | 确认变量与配置展开正确 |
| 编排启动 | `docker compose up -d` | 一条命令启动全部服务 |
| 编排排查 | `docker compose ps`、`docker compose logs -f` | 先看状态再看日志 |
| 编排停止 | `docker compose down` | 不带 `-v` 才保留数据卷 |

### 4.2 自测问题

1. 容器化部署与传统 jar 部署相比，主要消除了哪一类问题？代价是什么？
2. 后端 Dockerfile 为什么选 JRE 基础镜像？`ENTRYPOINT` 为什么用数组形式？
3. 后端容器连接 MySQL 时，为什么不能写 `127.0.0.1`？正确写法是什么？
4. 前端静态文件挂载与构建进镜像各适合什么场景？
5. 前端容器中的 `proxy_pass` 为什么写容器名而非宿主机地址？
6. `try_files $uri $uri/ /index.html` 解决了什么问题？
7. Docker Compose 的 `services`、`networks`、`volumes` 分别定义什么？
8. `depends_on` 能否保证数据库已就绪？若不能，应采用什么手段？
9. `docker compose down` 与 `docker compose down -v` 的区别是什么？
10. 修改代码后容器未更新，有哪些可能原因？分别如何处理？
