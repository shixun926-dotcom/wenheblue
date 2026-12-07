## 目录

- [[#一、常见命令]]
- [[#二、数据卷挂载]]
- [[#三、本地目录挂载]]
- [[#四、自定义镜像]]
- [[#五、Docker 网络]]
- [[#六、复习速查表]]

---

## 一、常见命令

**本章目录**

- [[#1.1 命令按操作对象分类]]
- [[#1.2 镜像相关命令]]
- [[#1.3 容器相关命令]]
- [[#1.4 命令之间的调用顺序]]

### 1.1 命令按操作对象分类

原大纲列出的命令可按操作对象分成两组：一组作用于镜像，一组作用于容器。分清对象是理解参数和删除规则的前提。

| 操作对象 | 命令 | 一句话作用 |
| --- | --- | --- |
| 镜像 | `docker pull` | 从仓库拉取镜像 |
| 镜像 | `docker images` | 列出本地镜像 |
| 镜像 | `docker rmi` | 删除本地镜像 |
| 镜像 | `docker build` | 依据 Dockerfile 构建镜像 |
| 镜像 | `docker save` | 把镜像导出为归档文件 |
| 镜像 | `docker load` | 从归档文件导入镜像 |
| 镜像 | `docker push` | 把镜像推送到仓库 |
| 容器 | `docker run` | 创建并启动容器 |
| 容器 | `docker ps` | 查看容器列表与状态 |
| 容器 | `docker logs` | 查看容器输出日志 |
| 容器 | `docker exec` | 在运行中的容器内执行命令 |
| 容器 | `docker stop` | 停止容器 |
| 容器 | `docker rm` | 删除容器 |

下图仅覆盖本章的常见命令：左侧命令作用于镜像，右侧命令作用于容器，底部给出一次典型部署的命令顺序。导图文件为 Docker常见命令导图.svg，与本文位于同一目录。

![](/knowledge-assets/Docker%E5%B8%B8%E8%A7%81%E5%91%BD%E4%BB%A4%E5%AF%BC%E5%9B%BE.svg)

### 1.2 镜像相关命令

镜像命令围绕「取得、查看、分发、删除」四个动作展开。

```bash
docker pull nginx:1.25
docker images
docker rmi nginx:1.25
docker build -t myapp:1.0 .
docker save -o nginx.tar nginx:1.25
docker load -i nginx.tar
docker push myuser/myapp:1.0
```

| 命令 | 常用形式 | 要点 |
| --- | --- | --- |
| `pull` | `docker pull 镜像:标签` | 本地不存在时才下载；标签省略时用 `latest` |
| `images` | `docker images` | 查看仓库名、标签、镜像 ID 与大小 |
| `rmi` | `docker rmi 镜像:标签` | 有容器依赖该镜像时会删除失败 |
| `build` | `docker build -t 名称:标签 .` | `-t` 指定名称，末尾的点表示构建上下文 |
| `save` | `docker save -o 文件.tar 镜像` | 导出镜像本身，不包含容器数据或数据卷 |
| `load` | `docker load -i 文件.tar` | 在另一台机器导入，适用于离线环境 |
| `push` | `docker push 命名空间/仓库:标签` | 需先 `docker login`，名称须与仓库路径一致 |

结论：`save` / `load` 走本地文件分发，`push` / `pull` 走仓库分发，二者解决的是同一个问题的不同网络条件。

### 1.3 容器相关命令

容器命令覆盖从创建到删除的完整生命周期。

```bash
docker run -d --name web -p 8080:80 nginx:1.25
docker ps
docker ps -a
docker logs -f --tail 100 web
docker exec -it web sh
docker stop web
docker rm web
```

| 命令 | 常用形式 | 要点 |
| --- | --- | --- |
| `run` | `docker run -d --name web -p 8080:80 镜像` | 创建并启动容器，是前一篇的重点命令 |
| `ps` | `docker ps`、`docker ps -a` | 前者只看运行中的容器，后者包含已停止的 |
| `logs` | `docker logs -f --tail 100 web` | `-f` 持续跟踪，`--tail` 限定末尾行数 |
| `exec` | `docker exec -it web sh` | `-i` 保持输入，`-t` 分配终端，退出用 `exit` |
| `stop` | `docker stop web` | 先发停止信号，给主进程收尾时间 |
| `rm` | `docker rm web`、`docker rm -f web` | 默认只能删除已停止的容器，`-f` 为强制删除 |

> [!tip] 排查问题的固定顺序
先看 `docker ps` 确认容器是否还在运行，再用 `docker logs` 看主进程输出，必要时用 `docker exec` 进入容器查看配置。三步能覆盖绝大多数启动失败场景。

### 1.4 命令之间的调用顺序

两组命令并非孤立：镜像是容器的来源，容器是镜像的运行态。

- 镜像侧闭环：`pull` / `build` / `load` 取得镜像 → `images` 查看 → `save` / `push` 分发 → `rmi` 删除
- 容器侧闭环：`run` 创建 → `ps` 查看 → `logs` / `exec` 排查 → `stop` 停止 → `rm` 删除
- 交叉约束：镜像被容器引用时无法删除；删除容器不会删除其来源镜像

> [!warning] 删除顺序不能颠倒
容器仍在运行时，`docker rmi` 会报镜像被占用；容器未停止时，`docker rm` 也会拒绝执行。正确顺序是 `stop` → `rm` → `rmi`。强制参数可以绕过检查，但不会替你处理仍在写入的数据。

---

## 二、数据卷挂载

**本章目录**

- [[#2.1 为什么需要数据卷]]
- [[#2.2 数据卷命令]]
- [[#2.3 使用数据卷启动容器]]
- [[#2.4 数据卷的边界]]

### 2.1 为什么需要数据卷

原大纲写道：数据卷是容器内目录与宿主机目录之间映射的桥梁，是虚拟的目录，但在宿主机中真实存在。

- 容器里的文件不宜直接编辑：改动写在容器可写层，容器删除后随之消失
- 数据卷由 Docker 管理，通过卷名引用，因此表现为「虚拟目录」
- 卷在宿主机文件系统上真实存在，默认位于 `/var/lib/docker/volumes/`，容器删除后仍保留
- 主要用途是数据持久化与容器间共享；数据库数据目录是典型场景

> [!note] 数据卷与下一章的本地目录挂载不同
数据卷用卷名引用，位置由 Docker 分配；本地目录挂载由用户指定宿主机绝对路径。两者都通过 `-v` 参数传入，但管理方与行为不同。

### 2.2 数据卷命令

数据卷有独立的命令组，与容器命令分开管理。

```bash
docker volume create appdata
docker volume ls
docker volume inspect appdata
docker volume rm appdata
docker volume prune
```

| 命令 | 作用 | 注意 |
| --- | --- | --- |
| `create` | 创建命名卷 | 名称在本机范围内唯一 |
| `ls` | 列出已有数据卷 | 包含命名卷与匿名卷 |
| `inspect` | 查看卷的详细信息 | `Mountpoint` 字段是宿主机上的真实路径 |
| `rm` | 删除指定卷 | 被容器使用时删除失败 |
| `prune` | 清理所有未被使用的卷 | 数据不可恢复，执行前需确认 |

### 2.3 使用数据卷启动容器

用 `-v 卷名:容器内路径` 把卷挂到容器中的目标目录。

```bash
docker run -d --name db \
  -v appdata:/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=StrongPassw0rd! \
  mysql:8.0

docker volume inspect appdata
```

- 命名卷首次挂载时，Docker 会把镜像中该目录的已有内容复制到卷里
- 多个容器可挂载同一个卷实现文件共享，但数据库类应用不适合多容器同时写入
- 容器删除后卷仍在，重新创建容器并挂载同名卷即可取回数据

### 2.4 数据卷的边界

数据卷解决持久化问题，但不自动解决备份与容量管理。

- 卷不随镜像 `save` 导出，迁移时需单独备份卷中的数据
- 卷名要纳入部署脚本，否则重建容器时挂载的是另一个空卷
- 生产环境的备份做法是把卷挂到临时容器，再执行打包命令

> [!warning] prune 与 rm -v 的删除范围不同
`docker volume rm` 删除指定卷，`docker volume prune` 批量清理所有未被使用的卷，数据不可恢复。`docker rm -v` 只清理容器关联的匿名卷，命名卷不会随之删除。

---

## 三、本地目录挂载

**本章目录**

- [[#3.1 命令写法]]
- [[#3.2 与数据卷挂载的区别]]
- [[#3.3 注意事项]]

### 3.1 命令写法

本地目录挂载（bind mount）把宿主机上的一个具体目录映射到容器内，格式为 `宿主路径:容器路径:权限`。

```bash
docker run -d --name web \
  -v /opt/app/html:/usr/share/nginx/html:ro \
  -p 8080:80 \
  nginx:1.25
```

- `/opt/app/html` 是宿主机目录，`/usr/share/nginx/html` 是容器内目录
- `:ro` 表示容器内只读，适合配置文件与静态资源；不写则默认可读写
- 宿主机路径应写绝对路径，Linux 上以 `/` 开头

### 3.2 与数据卷挂载的区别

两种挂载都使用 `-v`，差别在于「谁管理这份数据」。

| 对比项 | 数据卷挂载 | 本地目录挂载 |
| --- | --- | --- |
| 路径写法 | 卷名，如 `appdata` | 宿主机绝对路径 |
| 管理方 | Docker 管理 | 用户自行管理 |
| 实际存放位置 | `/var/lib/docker/volumes/` | 用户指定目录 |
| 首次挂载行为 | 复制镜像目录内容到卷 | 用宿主目录遮蔽容器目录，不复制 |
| 迁移方式 | 挂到临时容器后备份 | 直接复制宿主目录 |
| 典型用途 | 数据库数据、容器间共享 | 配置文件、代码目录、日志 |

结论：需要 Docker 托管并与容器解耦时选数据卷；需要直接编辑或按既定路径存放时选本地目录挂载。

### 3.3 注意事项

本地目录挂载的风险集中在目录不存在与目录被覆盖两处。

- 宿主目录不存在时，Docker 会自动创建，属主通常是 root，容器内进程可能因权限不足写入失败
- 挂载会遮蔽容器内原有内容，直接挂空目录到配置目录会导致应用读不到默认配置
- 容器内外用户 UID 不一致时会报权限拒绝，需调整宿主目录属主或使用 `--user` 指定用户
- 启用 SELinux 的系统可能需要 `:Z` 或 `:z` 后缀处理标签，具体策略以系统配置为准

> [!warning] 挂载配置目录前先备份原文件
正确做法是先启动一次容器，把默认配置复制到宿主目录，修改后再挂载回去。直接挂载空目录会覆盖容器内原有配置，导致 Nginx 等应用启动失败。

---

## 四、自定义镜像

**本章目录**

- [[#4.1 自定义镜像的步骤]]
- [[#4.2 入口、层与基础镜像]]
- [[#4.3 Dockerfile 常见指令]]
- [[#4.4 构建与验证]]

### 4.1 自定义镜像的步骤

自定义镜像就是把应用与运行环境打包成可复用的镜像，步骤固定为四步。

1. 编写 Dockerfile，声明基础镜像、要复制的文件与启动命令
2. 执行 `docker build -t 名称:标签 构建上下文` 生成镜像
3. 用 `docker run` 启动容器验证行为是否符合预期
4. 用 `docker push` 或 `docker save` 分发镜像

原大纲中的「构建镜像命令、入口、层、基础镜像」分别对应第 2 步、启动命令、构建产物结构和第 1 步的起点。

### 4.2 入口、层与基础镜像

三个概念决定镜像能否正确启动以及后续维护成本。

- **基础镜像**：由 `FROM` 指定，提供操作系统库与运行时，是镜像的第一层
- **层**：Dockerfile 中每条指令生成一层，各层只读且可缓存，最终叠加成镜像
- **入口**：`ENTRYPOINT` 或 `CMD` 指定容器启动后执行的命令，决定容器是否持续运行

```dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/demo.jar app.jar
EXPOSE 8080
ENV TZ=Asia/Shanghai
ENTRYPOINT ["java", "-jar", "app.jar"]
```

- `WORKDIR` 避免后续指令反复写绝对路径
- `COPY` 从构建上下文中取文件，`target/demo.jar` 是相对于上下文的路径
- `ENTRYPOINT` 使用数组形式时，Java 进程直接成为容器主进程，能收到 `docker stop` 发出的信号

> [!tip] 指令顺序影响构建速度
Docker 按顺序缓存每一层。变动频繁的步骤放在后面，改动代码时只需重建末尾几层；把包管理器更新与依赖安装合并到同一条 `RUN`，可减少层数与镜像体积。

### 4.3 Dockerfile 常见指令

下表覆盖自定义镜像中最常用的指令，按需组合即可。

| 指令 | 作用 | 示例 |
| --- | --- | --- |
| `FROM` | 指定基础镜像 | `FROM openjdk:17-jdk-slim` |
| `WORKDIR` | 设置后续指令的工作目录 | `WORKDIR /app` |
| `COPY` | 从构建上下文复制文件 | `COPY target/app.jar /app/` |
| `ADD` | 类似 COPY，支持 URL 与自动解压 | `ADD src.tar.gz /app/` |
| `RUN` | 构建阶段执行命令 | `RUN apt-get update && apt-get install -y curl` |
| `ENV` | 设置环境变量 | `ENV TZ=Asia/Shanghai` |
| `EXPOSE` | 声明容器监听端口 | `EXPOSE 8080` |
| `CMD` | 提供默认启动命令或参数 | `CMD ["java", "-jar", "app.jar"]` |
| `ENTRYPOINT` | 固定容器入口命令 | `ENTRYPOINT ["java", "-jar", "app.jar"]` |
| `VOLUME` | 声明匿名卷挂载点 | `VOLUME /data` |

- `EXPOSE` 只是声明，不会自动对宿主机开放端口，仍需 `docker run -p`
- `CMD` 可被 `docker run` 后的命令覆盖，`ENTRYPOINT` 则作为固定前缀
- 用 `.dockerignore` 排除本地构建产物与编辑器文件，可显著减小构建上下文

### 4.4 构建与验证

构建命令末尾的点是构建上下文，不是输出目录。

```bash
docker build -t myapp:1.0 .
docker images myapp
docker run -d --name app -p 8080:8080 myapp:1.0
docker logs -f app
```

- 构建上下文会被整体发送给 Docker 守护进程，放错文件会拖慢构建
- 标签命名沿用前一篇的版本策略，生产环境使用固定版本而非 `latest`
- 验证通过后再推送仓库或导出归档，避免分发不可用镜像

---

## 五、Docker 网络

**本章目录**

- [[#5.1 默认的 bridge 网络]]
- [[#5.2 自定义网络命令]]
- [[#5.3 网络与端口暴露的边界]]

### 5.1 默认的 bridge 网络

原大纲写道：默认情况下，所有容器都以 bridge 方式连接到 Docker 的一个虚拟网桥上。该网桥通常名为 docker0，容器从中获得内网地址。

```mermaid
flowchart LR
    H[宿主机] --- B[docker0 虚拟网桥]
    B --- C1[容器一 172.17.0.2]
    B --- C2[容器二 172.17.0.3]
    H -->|端口映射 -p| B
```

- 未指定 `--network` 的容器都会接入默认 bridge
- 默认 bridge 中容器之间可用 IP 通信，但不具备按容器名自动解析的能力
- 不做端口映射时，容器只在该 Docker 网络内可达，外部无法直接访问

### 5.2 自定义网络命令

自定义网络提供名称解析与更好的隔离，是多个容器协同部署时的推荐做法。

```bash
docker network ls
docker network inspect bridge
docker network create appnet
docker run -d --name db --network appnet mysql:8.0
docker network connect appnet web
docker network disconnect appnet web
docker network rm appnet
```

- 自定义 bridge 网络内可直接用容器名互访，无需记忆 IP
- `connect` / `disconnect` 用于把已存在的容器接入或移出网络
- 删除网络前需先断开或删除其中的容器

### 5.3 网络与端口暴露的边界

网络模式决定容器「和谁通信」，端口映射决定「谁能从外部访问」，二者独立配置。

| 场景 | 做法 |
| --- | --- |
| 外部访问容器服务 | 启动时加 `-p 宿主端口:容器端口` |
| 自定义网络内容器互访 | 使用容器名作为主机名 |
| 默认 bridge 内容器互访 | 使用容器 IP，长期部署不推荐 |
| 完全隔离网络 | 启动时指定 `--network none` |
| 与宿主机共享网络栈 | 指定 `--network host`，Linux 下有端口冲突风险 |

结论：加入同一自定义网络只解决容器互访，不会自动把服务暴露到宿主机之外；对外访问仍需端口映射与安全组放行。

---

## 六、复习速查表

**本章目录**

- [[#6.1 命令速查]]
- [[#6.2 易错对照]]
- [[#6.3 自测问题]]

### 6.1 命令速查

按操作对象汇总本篇命令，便于部署现场快速核对。

| 类别 | 命令 | 一句话作用 |
| --- | --- | --- |
| 镜像 | `docker pull nginx:1.25` | 拉取镜像 |
| 镜像 | `docker images` | 查看本地镜像 |
| 镜像 | `docker rmi nginx:1.25` | 删除本地镜像 |
| 镜像 | `docker build -t myapp:1.0 .` | 构建镜像 |
| 镜像 | `docker save -o app.tar myapp:1.0` | 导出镜像归档 |
| 镜像 | `docker load -i app.tar` | 导入镜像归档 |
| 镜像 | `docker push myuser/myapp:1.0` | 推送镜像 |
| 容器 | `docker run -d --name web -p 8080:80 nginx` | 创建并启动容器 |
| 容器 | `docker ps -a` | 查看全部容器 |
| 容器 | `docker logs -f web` | 持续查看日志 |
| 容器 | `docker exec -it web sh` | 进入容器 |
| 容器 | `docker stop web` | 停止容器 |
| 容器 | `docker rm web` | 删除容器 |
| 数据卷 | `docker volume create appdata` | 创建命名卷 |
| 数据卷 | `docker volume inspect appdata` | 查看挂载点 |
| 数据卷 | `docker volume prune` | 清理未使用的卷 |
| 网络 | `docker network create appnet` | 创建自定义网络 |
| 网络 | `docker network connect appnet web` | 把容器接入网络 |

### 6.2 易错对照

以下错误在部署现场出现频率较高，按现象定位即可。

| 现象 | 根因 | 处理手段 |
| --- | --- | --- |
| `docker rmi` 报镜像被占用 | 仍有容器引用该镜像 | 先 `stop`、`rm` 容器，再删镜像 |
| `docker rm` 报容器仍在运行 | 未停止就删除 | 先 `stop`，确认后删除 |
| 容器启动后立即退出 | 主进程结束或配置错误 | 用 `docker logs` 查看退出原因 |
| 外部访问不到容器 | 端口未映射、写反或安全组未放行 | 核对 `docker ps` 的 PORTS 列与防火墙 |
| 挂载后配置丢失 | 本地目录遮蔽了容器原目录 | 先把默认配置复制到宿主目录 |
| 容器内无权限写挂载目录 | 宿主目录属主或 UID 不匹配 | 调整属主或用 `--user` 指定用户 |
| 自定义网络内无法按名称访问 | 容器未接入同一网络 | 用 `docker network inspect` 核对成员 |

### 6.3 自测问题

1. 常见命令中，哪些作用于镜像，哪些作用于容器？删除顺序为什么不能颠倒？
2. `docker save` / `load` 与 `docker push` / `pull` 的区别是什么？
3. `docker logs`、`docker exec`、`docker ps` 在排查问题时的分工是什么？
4. 为什么说容器的可写层不适合长期保存业务数据？
5. 数据卷「是虚拟目录，但真实存在于宿主机」应如何理解？
6. 命名卷首次挂载到已有数据的容器目录时，会发生什么？本地目录挂载呢？
7. `docker volume rm` 与 `docker volume prune` 的删除范围有何不同？
8. Dockerfile 中的基础镜像、层和入口分别由哪些指令决定？
9. `EXPOSE 8080` 是否等于对外暴露 8080 端口？说明理由。
10. 默认 bridge 与自定义网络在容器互访上有什么关键差异？
