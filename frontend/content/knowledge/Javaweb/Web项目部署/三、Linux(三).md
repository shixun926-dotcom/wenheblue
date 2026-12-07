## 目录

- [[#一、软件安装方式]]
- [[#二、安装 JDK]]
- [[#三、安装 MySQL]]
- [[#四、安装 Nginx]]
- [[#五、项目部署]]
- [[#六、复习速查表]]
- [[#附录：待归类条目]]

---

## 一、软件安装方式

**本章目录**

- [[#1.1 四种安装方式的定义]]
- [[#1.2 各方式的基本操作]]
- [[#1.3 四种方式对比与选择]]
- [[#1.4 安装前的通用准备]]

### 1.1 四种安装方式的定义

原始大纲列出「二进制发布包、rpm 安装、yum 安装、源码编译安装」四种方式。它们的差异不在「装什么」，而在「软件以什么形态到达系统、依赖由谁解决」。

- **二进制发布包**：厂商预先编译好的压缩包，解压后配置环境变量即可使用，例如 JDK、Tomcat 的 `.tar.gz`
- **rpm 安装**：Red Hat Package Manager 的缩写，既是包格式也是命令名，负责把已编译的文件按记录安装到系统，并登记到包数据库
- **yum 安装**：Yellowdog Updater Modified，基于 rpm 的包管理器，自动从仓库下载安装包并解决库依赖
- **源码编译安装**：下载源代码，经 `configure` 配置、`make` 编译、`make install` 安装，可按需求启用模块

> [!note] rpm 与 yum 不是并列关系
rpm 是包格式与底层安装工具，yum 是建立在 rpm 之上的包管理器。yum 下载的仍然是 rpm 包，只是把「找包、找依赖、下载、安装」四步合成一条命令。Debian / Ubuntu 系发行版对应的是 `apt` 与 `.deb`，命令不可照搬到 CentOS。

### 1.2 各方式的基本操作

四种方式的操作闭环如下，命令中的包名需按实际版本替换。

```bash
# 二进制发布包：解压到约定目录，再配置 PATH
tar -zxvf jdk-8u381-linux-x64.tar.gz -C /usr/local/java

# rpm：安装、查询、卸载均针对本地包或已登记的包
rpm -ivh package-1.0.rpm
rpm -qa | grep nginx
rpm -e package-name

# yum：仓库中解析依赖并自动下载安装
yum install -y nginx
yum update -y nginx
yum remove -y nginx

# 源码编译：配置 → 编译 → 安装
./configure --prefix=/usr/local/nginx
make
make install
```

- `rpm -ivh` 中 `-i` 安装、`-v` 显示过程、`-h` 显示进度条
- `yum -y` 自动回答「是」，适合脚本；手工排查依赖时先去掉 `-y` 看清将安装什么
- `--prefix` 决定源码编译的安装根目录，卸载时可 `rm -r` 整个目录，不污染系统路径
- RHEL 8 及以后用 `dnf`，`yum` 作为兼容命令仍可用；Ubuntu 使用 `apt install`

### 1.3 四种方式对比与选择

下表从依赖处理与维护成本两个维度对比，选择依据为「是否愿意用自动化换取控制权」。

| 方式 | 交付物 | 依赖处理 | 主要优势 | 代价与局限 | 典型用途 |
| --- | --- | --- | --- | --- | --- |
| 二进制发布包 | 压缩包 | 需自行确认 | 跨发行版通用，版本新 | 不进包数据库，升级卸载靠手工 | JDK、Tomcat |
| rpm | `.rpm` 文件 | 手动补齐缺失依赖 | 安装快，可查询、可卸载 | 依赖不自动解决，发行版之间不通用 | 离线环境已有 rpm 包 |
| yum | 在线仓库中的 rpm 包 | 自动解析并下载 | 一条命令完成安装与依赖处理 | 仓库版本可能偏旧，依赖网络与软件源 | Nginx、MySQL 等常规软件 |
| 源码编译 | 源代码 | 编译期链接系统库 | 可定制模块与安装路径 | 耗时，需编译工具链，升级需重编 | 特殊模块或指定版本 |

结论：常规部署优先用 yum；需要跨发行版复用或指定版本时用二进制包；只有 yum 仓库版本不满足要求时才编译源码。

> [!warning] rpm 的弊端要落到实处
rpm 只安装自己，缺失的依赖库会直接报错并中止。例如安装 MySQL 的 rpm 包时若提示缺少 `libaio`，需先安装该库，或改用 `yum localinstall xxx.rpm` 让 yum 补依赖。这是原始笔记「rpm 安装（弊端）」所指的核心问题。

### 1.4 安装前的通用准备

安装前先确认三件事，可避免多数「包下错、装不上」的问题。

```bash
cat /etc/os-release       # 确认发行版与版本，决定用 yum 还是 apt
uname -m                  # 确认架构：x86_64 / aarch64
rpm -qa | grep -i jdk     # 确认是否已装同类软件，避免版本冲突
```

- 上传工具：`scp 本地文件 root@服务器IP:/opt/`，或用 MobaXterm 的 SFTP 面板拖拽
- 解压前先 `ls -lh` 核对文件大小，传输不完整会导致解压时报意外结尾
- 解压后用 `ls` 确认目录层级，防止多套一层目录导致 `JAVA_HOME` 指错位置
- 涉及服务端口时，同时检查系统防火墙与云平台安全组，二者独立生效

---

## 二、安装 JDK

**本章目录**

- [[#2.1 确认环境与选择版本]]
- [[#2.2 解压安装与配置环境变量]]
- [[#2.3 验证与常见失败原因]]

### 2.1 确认环境与选择版本

JDK（Java Development Kit，Java 开发工具包）提供编译与运行 Java 程序所需的工具。后端项目部署在服务器上时，选择原则是「与项目编译版本一致或更高」，而非单纯追新。

```bash
java -version                     # 查看当前版本；未安装时提示 command not found
rpm -qa | grep -i jdk             # 查看已安装的 JDK 包
uname -m                          # x86_64 对应 64 位 Intel / AMD 安装包
```

- Java 8、11、17、21 为长期支持版本，生产环境优先在这些版本中选择
- 下载包名中的 `x64`、`aarch64` 必须与实际架构一致，错版无法执行
- 部分系统预装 OpenJDK，与手动安装的 JDK 并存时，实际生效版本由 `PATH` 顺序决定

### 2.2 解压安装与配置环境变量

以二进制发布包为例，完整步骤为「创建目录 → 解压 → 写环境变量 → 使配置生效」。

```bash
mkdir -p /usr/local/java
tar -zxvf jdk-8u381-linux-x64.tar.gz -C /usr/local/java
ls /usr/local/java                     # 确认解压出的目录名，如 jdk1.8.0_381
vim /etc/profile
```

在 `/etc/profile` 文件末尾追加以下内容，路径需与上一步的实际目录名一致。

```bash
export JAVA_HOME=/usr/local/java/jdk1.8.0_381
export PATH=$PATH:$JAVA_HOME/bin
```

```bash
source /etc/profile                    # 立即生效；重新登录也会自动加载
java -version
```

- `/etc/profile` 对所有用户生效，`~/.bashrc` 只对当前用户生效；服务器部署推荐前者
- PATH 采用「追加」写法 `$PATH:$JAVA_HOME/bin`，直接写成 `$JAVA_HOME/bin` 会覆盖系统原有命令路径
- 由 systemd 托管的服务不加载交互式 shell 的配置，需在 service 文件中显式设置环境变量或使用 java 绝对路径

> [!tip] JDK 9 之后不要照抄 CLASSPATH
老教程常写 `export CLASSPATH=.:$JAVA_HOME/lib/dt.jar:$JAVA_HOME/lib/tools.jar`。`dt.jar` 与 `tools.jar` 在 JDK 9 后被移除，照抄会在新版本上留下无效路径。现代 JDK 只需配置 `JAVA_HOME` 与 `PATH`。

### 2.3 验证与常见失败原因

验证环节必须同时确认「命令能找到」和「版本符合预期」，只看其中一项容易误判。

```bash
echo $JAVA_HOME
which java
java -version
javac -version
```

| 现象 | 根因 | 排查与处理 |
| --- | --- | --- |
| `java: command not found` | PATH 未生效或路径写错 | 执行 `source /etc/profile`；用 `echo $PATH` 核对 |
| 版本仍是旧 JDK | 系统预装版本在 PATH 中靠前 | `which java` 定位实际命令，调整 PATH 顺序或卸载旧包 |
| `JAVA_HOME` 为空 | 只改了当前 shell，未写入配置文件 | 检查 `/etc/profile` 是否保存成功，再重新登录 |
| 执行时报「无法执行二进制文件」 | 下载包架构与系统不符 | 对照 `uname -m` 重新下载 |
| 服务启动找不到 java | systemd 不读取用户环境变量 | 在 service 文件中用绝对路径或 `Environment=` 指定 |

---

## 三、安装 MySQL

**本章目录**

- [[#3.1 选择安装方式]]
- [[#3.2 安装与初始化]]
- [[#3.3 首次登录与修改口令]]
- [[#3.4 远程访问与端口放行]]
- [[#3.5 常见故障排查]]

### 3.1 选择安装方式

MySQL 提供 yum 仓库、rpm 包与源码三种主要形态。部署业务系统时优先选 yum，原因是它同时处理依赖与服务注册。

```bash
rpm -qa | grep -i mariadb        # CentOS 自带 MariaDB，与 MySQL 冲突时需先移除
yum remove -y mariadb-libs
```

- 添加 MySQL 官方 yum 源：`rpm -Uvh mysql80-community-release-el7-*.rpm`。文件名中的版本号按官网实际下载文件替换
- 离线环境可下载 rpm  bundle，用 `yum localinstall *.rpm` 安装，让 yum 补依赖
- 需自定义数据目录或编译参数时才考虑源码方式，其维护成本明显高于前两种

> [!warning] 卸载 mariadb-libs 会影响依赖它的软件
执行前先用 `rpm -qa | grep -i mariadb` 列出全部相关包，确认没有业务软件依赖它们。生产服务器操作前先做系统快照或配置备份。

### 3.2 安装与初始化

rpm 包安装完成后，首次启动会自动完成数据目录初始化并生成临时密码，无需手工执行初始化命令。

```bash
yum install -y mysql-community-server
systemctl start mysqld
systemctl enable mysqld           # 设置开机自启
systemctl status mysqld
```

需要手工初始化时（例如数据目录被清空），使用下列命令。

```bash
mysqld --initialize --user=mysql --datadir=/var/lib/mysql
chown -R mysql:mysql /var/lib/mysql
```

| 路径 | 用途 |
| --- | --- |
| `/etc/my.cnf` | 主配置文件，RHEL 系默认位置 |
| `/var/lib/mysql` | 默认数据目录，存放库表文件 |
| `/var/log/mysqld.log` | 错误日志，初始化临时密码也在其中 |
| `/var/run/mysqld/mysqld.sock` | 本机连接的套接字文件 |

> [!note] 发行版之间路径不同
Ubuntu 的配置文件通常位于 `/etc/mysql/mysql.conf.d/`，服务名为 `mysql` 而非 `mysqld`。本篇命令以 CentOS / RHEL 系为例，换系统时先确认服务名与配置路径。

### 3.3 首次登录与修改口令

MySQL 8 初始化完成后会生成临时密码，须先取出再登录，登录后立即修改。

```bash
grep 'temporary password' /var/log/mysqld.log
mysql -uroot -p                        # 输入上一步取出的临时密码
```

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'StrongPassw0rd!';
FLUSH PRIVILEGES;
```

- 默认密码策略要求包含大小写字母、数字与特殊字符，弱口令会被拒绝
- `'root'@'localhost'` 中的 host 是账号的一部分，它只允许本机登录，远程登录需要另外创建账号
- 老版本客户端若报 `caching_sha2_password` 相关错误，说明认证插件不兼容，可升级驱动或为账号指定兼容插件，具体写法以实际 MySQL 版本为准

### 3.4 远程访问与端口放行

远程连接失败通常同时涉及账号权限、服务监听地址与网络策略三层，逐层排查即可定位。

```sql
CREATE USER 'app'@'%' IDENTIFIED BY 'StrongPassw0rd!';
GRANT ALL PRIVILEGES ON appdb.* TO 'app'@'%';
FLUSH PRIVILEGES;
```

MySQL 8 不再允许用 `GRANT` 语句隐式创建用户，必须先 `CREATE USER`。生产环境应把 `%` 收窄为应用服务器的 IP，且只为业务库授权。

在 `/etc/my.cnf` 的 `[mysqld]` 段确认监听地址，随后放行端口。

```bash
# /etc/my.cnf
[mysqld]
bind-address=0.0.0.0
```

```bash
systemctl restart mysqld
firewall-cmd --permanent --add-port=3306/tcp
firewall-cmd --reload
```

- `bind-address=127.0.0.1` 表示只接受本机连接，远程必然失败
- 云服务器还需在控制台安全组放行 `3306`，系统防火墙放行不等于公网可达
- 从另一台机器验证：`mysql -h 服务器IP -u app -p -P 3306`

### 3.5 常见故障排查

下表按报错现象给出根因与处理顺序，日志始终是第一手依据。

| 现象 | 常见根因 | 处理手段 |
| --- | --- | --- |
| 服务启动即退出 | 数据目录属主不对 | `chown -R mysql:mysql /var/lib/mysql` 后重启 |
| 提示端口被占用 | 已有其他 MySQL 或 MariaDB | `ss -lntp \| grep 3306` 定位进程 |
| 远程连接超时 | 防火墙或安全组未放行 | 检查 `firewall-cmd --list-ports` 与云平台安全组 |
| 提示 Access denied | 账号的 host 不匹配 | 确认用户名完整形式为 `'app'@'主机'` |
| 本机可连、远程不可连 | `bind-address` 限制 | 检查 `/etc/my.cnf` 并重启服务 |
| 客户端报公钥检索错误 | 认证插件与驱动不兼容 | 升级 JDBC 驱动或调整账号认证插件 |

---

## 四、安装 Nginx

**本章目录**

- [[#4.1 安装方式与版本确认]]
- [[#4.2 关键目录与配置文件]]
- [[#4.3 配置校验与生效]]
- [[#4.4 端口放行与访问验证]]

### 4.1 安装方式与版本确认

Nginx 是高性能的 HTTP 与反向代理服务器，在项目部署中承担静态资源托管和请求转发两项职责。

```bash
yum install -y nginx               # CentOS 7 通常需先启用 EPEL 源
nginx -v                           # 查看版本，确认安装成功
```

源码编译适合需要额外模块或指定安装路径的场景。

```bash
./configure --prefix=/usr/local/nginx --with-http_ssl_module
make && make install
/usr/local/nginx/sbin/nginx -v
```

- yum 安装的可执行文件在 `/usr/sbin/nginx`，源码编译的在自己的 `--prefix` 目录下
- 两种方式二选一，同时安装会出现两个 nginx 命令，端口冲突且难以判断生效的是哪个
- CentOS 8 及以后 nginx 位于 AppStream 仓库，EPEL 并非必需，以实际仓库可用性为准

### 4.2 关键目录与配置文件

yum 安装后的文件按用途分散在多个目录，修改配置前先确认目标路径。

| 路径 | 用途 |
| --- | --- |
| `/etc/nginx/nginx.conf` | 主配置文件，定义全局参数与 `include` 范围 |
| `/etc/nginx/conf.d/` | 站点配置目录，习惯上每个项目一个 `.conf` 文件 |
| `/usr/sbin/nginx` | 可执行文件 |
| `/usr/share/nginx/html` | 默认静态站点根目录 |
| `/var/log/nginx/access.log` | 访问日志 |
| `/var/log/nginx/error.log` | 错误日志，配置出错时优先查看 |
| `/usr/local/nginx/` | 源码编译时的默认安装根目录 |

### 4.3 配置校验与生效

修改配置后先校验语法，再让进程重新读取配置，避免把错误配置加载到运行中。

```bash
nginx -t                           # 校验配置文件语法与路径
nginx -T                           # 输出完整生效配置，含 include 展开结果
```

- `nginx -t` 只做检查，不重启进程，也不会使改动生效
- 校验通过后仍需执行 reload 或 restart，新配置才会被工作进程采用
- 报 `bind() to 0.0.0.0:80 failed` 时说明端口被占用，用 `ss -lntp | grep 80` 定位

### 4.4 端口放行与访问验证

Nginx 默认监听 `80` 端口，需在系统防火墙与云平台安全组两处放行。

```bash
firewall-cmd --permanent --add-service=http
firewall-cmd --reload
curl -I http://127.0.0.1/
```

- 本机 `curl` 返回 `200 OK` 只说明服务正常，外网访问还需安全组放行
- 从另一台机器访问 `http://服务器IP/`，能看到默认欢迎页即部署链路打通
- 使用 `443` 端口时另行放行 https，并配置证书

---

## 五、项目部署

**本章目录**

- [[#5.1 部署整体流程]]
- [[#5.2 前端部署]]
- [[#5.3 Nginx 启动、停止与重新加载]]
- [[#5.4 后端部署]]
- [[#5.5 后台运行与查看进程]]
- [[#5.6 终止进程与回滚]]
- [[#5.7 部署后验证]]

### 5.1 部署整体流程

原始大纲的「部署在 Linux」可拆成前后端两条线。两条线在 Nginx 处汇合：Nginx 直接返回前端静态文件，把接口请求转发给后端进程。

```mermaid
flowchart LR
    A[本地构建前端 dist] --> B[上传静态文件]
    B --> C[Nginx 静态托管]
    D[本地构建后端 jar] --> E[上传 jar 与配置]
    E --> F[后台启动 Java 进程]
    F --> G[监听 8080 端口]
    C --> H[Nginx 反向代理]
    G --> H
    H --> I[浏览器访问服务器 IP]
```

- 前端产物是静态文件，不需要在服务器安装 Node.js
- 后端产物是可执行 jar，服务器只需 JDK
- 两侧都上传完成后才启动服务，可避免接口尚未就绪时前端报错

### 5.2 前端部署

Vue 等前端项目先在本地构建，再把 `dist` 目录上传到 Nginx 的静态目录。

```bash
npm install
npm run build                                  # 生成 dist 目录
scp -r dist/* root@服务器IP:/usr/share/nginx/html/
chmod -R 755 /usr/share/nginx/html
```

在 `/etc/nginx/conf.d/` 下新建站点配置，处理历史路由与接口转发。

```nginx
server {
    listen 80;
    server_name 服务器IP或域名;

    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;    # history 路由刷新时回退到入口页
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080/;   # 末尾斜杠会去掉 /api 前缀
    }
}
```

- `try_files` 一行是解决「前端页面刷新 404」的关键，hash 路由模式则不需要
- `proxy_pass` 末尾有无斜杠含义不同：有斜杠时 `/api/user` 转为后端的 `/user`，无斜杠则保留 `/api` 前缀
- Nginx 工作进程以 `nginx` 用户运行，静态目录至少要有读与执行权限
- 文件名大小写按 Linux 规则严格匹配，本地 Windows 构建时就要核对引用路径

### 5.3 Nginx 启动、停止与重新加载

同名操作有 systemctl 与 nginx 自带命令两套写法。前者由 systemd 托管，后者直接向主进程发信号，选定一种后不要混用。

| 操作 | systemctl 写法 | 直接命令 | 效果 |
| --- | --- | --- | --- |
| 启动 | `systemctl start nginx` | `nginx` | 启动服务 |
| 立即停止 | `systemctl stop nginx` | `nginx -s stop` | 中断当前请求后退出 |
| 优雅停止 | — | `nginx -s quit` | 处理完当前请求再退出 |
| 重新加载 | `systemctl reload nginx` | `nginx -s reload` | 不中断连接，应用新配置 |
| 重启 | `systemctl restart nginx` | — | 先停后起，有短暂中断 |
| 校验配置 | — | `nginx -t` | 只检查语法，不改动运行中的服务 |
| 查看状态 | `systemctl status nginx` | `ps -ef \| grep nginx` | 查看运行状况 |

> [!warning] 改完配置先校验再重载
`nginx -t` 通过后再执行 reload。若配置有语法错误，reload 会失败而旧进程仍在运行，容易误判为「已经生效」，尤其是反复修改端口或路由时。

> [!note] 源码编译的 Nginx 没有服务单元
yum 安装会注册 systemd 服务，源码编译的 Nginx 只能用 `nginx -s` 系列命令。若需要开机自启与 `systemctl` 管理，须自行在 `/etc/systemd/system/` 下编写 service 文件。

### 5.4 后端部署

Spring Boot 项目打包为内嵌 Tomcat 的可执行 jar，服务器上无需单独安装 Tomcat。

```bash
mvn clean package -DskipTests
ls -lh target/*.jar
scp target/demo-0.0.1-SNAPSHOT.jar root@服务器IP:/opt/app/
java -jar /opt/app/demo-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod
```

- `--spring.profiles.active=prod` 指定生产配置，数据库连接与日志级别写在 `application-prod.yml` 中
- 默认端口为 `8080`，与 Nginx 的 `proxy_pass` 保持一致；改端口需同步修改两处
- jar 文件名含版本号，每次上传会产生新文件。建议固定名称或在启动脚本中统一引用，避免多版本并存
- 以上命令在前台运行，终端关闭后进程随之退出，实际部署必须按下一节方式后台启动

### 5.5 后台运行与查看进程

`&` 只把任务放到当前终端的后台，会话断开时进程仍会收到挂断信号。`nohup` 忽略该信号，才是长期运行所需的方式。

```bash
cd /opt/app
nohup java -jar demo.jar --spring.profiles.active=prod > demo.log 2>&1 &
echo $! > demo.pid
```

- `> demo.log 2>&1` 把标准输出与错误输出都写入同一日志文件，便于统一排查
- `&` 必须放在命令末尾；`echo $!` 记录刚启动进程的 PID，供后续停止时使用
- `jobs` 只能看到当前终端的后台任务，换一个终端就查不到，跨终端应使用 `ps`

```bash
ps -ef | grep java                 # 查看 Java 进程及启动参数
ss -lntp | grep 8080               # 确认端口由哪个进程监听
tail -f /opt/app/demo.log          # 实时观察启动日志
```

> [!warning] 不要只凭 ps 结果判断服务状态
同名 Java 进程可能不止一个，仅看 `grep java` 的结果容易误判。以 PID 文件和端口监听结果为准，两者都对应上了才算启动成功。

### 5.6 终止进程与回滚

停止服务时优先使用默认信号，给应用留出关闭数据库连接的时间；强制终止只作为最后手段。

```bash
kill $(cat /opt/app/demo.pid)      # 读取 PID 文件，发送默认 SIGTERM
kill -15 12345                     # 显式发送 SIGTERM，可被应用捕获并优雅退出
kill -9 12345                      # SIGKILL，立即终止，无法被捕获
pkill -f demo.jar                  # 按命令行特征匹配，注意误杀范围
```

| 信号 | 编号 | 含义 | 使用场景 |
| --- | --- | --- | --- |
| SIGTERM | 15 | 请求进程正常退出 | 默认停止方式，优先使用 |
| SIGKILL | 9 | 强制终止 | 进程无响应时的最后手段 |
| SIGINT | 2 | 中断，相当于终端按 Ctrl + C | 前台进程 |
| SIGHUP | 1 | 终端会话断开 | 不加 `nohup` 的后台进程会被此信号终止 |

回滚依赖版本留存：升级前用 `cp demo.jar demo.jar.bak` 保留上一版，确认新版本异常后依次停止、还原、启动、验证。Spring Boot 2.3 及以上可配置 `server.shutdown=graceful` 配合优雅停机，具体端点行为以实际版本为准。

### 5.7 部署后验证

验证应覆盖「后端进程、Nginx、外网入口」三层，逐层排查可快速定位故障位置。

```bash
curl -i http://127.0.0.1:8080/actuator/health    # 需引入 actuator 并暴露端点
curl -I http://127.0.0.1/                         # 验证 Nginx 是否正常返回
tail -n 200 /opt/app/demo.log                     # 查看后端最近日志
tail -f /var/log/nginx/error.log                  # 观察 Nginx 错误日志
```

- 未引入 actuator 依赖时，健康检查地址返回 404 属正常现象，可改用业务接口验证
- 本机验证通过后，再从另一台机器访问 `http://服务器IP/`，确认防火墙与安全组配置正确
- 前端报接口 502 时，重点检查后端进程是否存活、端口是否一致、 Nginx 的 `proxy_pass` 是否正确

---

## 六、复习速查表

**本章目录**

- [[#6.1 安装方式速查]]
- [[#6.2 命令速查]]
- [[#6.3 自测问题]]

### 6.1 安装方式速查

按「安装什么」选择方式，避免对不同软件套用同一套流程。

| 目标 | 推荐方式 | 关键动作 |
| --- | --- | --- |
| JDK | 二进制发布包 | 解压、配置 `JAVA_HOME` 与 PATH |
| MySQL | yum | 加官方源、启动 `mysqld`、改初始密码 |
| Nginx | yum | 安装后改 `conf.d` 站点配置 |
| 需特定编译模块的软件 | 源码编译 | `configure`、`make`、`make install` |
| 离线环境 | rpm 本地包 | `yum localinstall` 补依赖 |

### 6.2 命令速查

部署现场高频命令集中如下，按用途分组记忆。

| 用途 | 命令 |
| --- | --- |
| 查询系统信息 | `cat /etc/os-release`、`uname -m` |
| 安装软件 | `yum install -y 包名`、`rpm -ivh 包名.rpm` |
| 解压发布包 | `tar -zxvf 包名.tar.gz -C 目标目录` |
| 配置 JDK 环境变量 | `source /etc/profile`、`java -version` |
| 管理服务 | `systemctl start\|stop\|reload\|enable 服务名` |
| 校验 Nginx 配置 | `nginx -t` |
| 后台启动 jar | `nohup java -jar app.jar > app.log 2>&1 &` |
| 查看进程与端口 | `ps -ef \| grep java`、`ss -lntp` |
| 查看日志 | `tail -f app.log`、`tail -n 200 app.log` |
| 停止进程 | `kill PID`、`kill -9 PID`、`pkill -f app.jar` |
| 放行端口 | `firewall-cmd --permanent --add-port=端口/tcp && firewall-cmd --reload` |

### 6.3 自测问题

1. rpm 与 yum 的关系是什么？为什么说 rpm 的弊端集中在依赖处理上？
2. 什么情况下应选择源码编译安装，而不是 yum 安装？
3. 配置 JDK 环境变量时为什么 PATH 要写成 `$PATH:$JAVA_HOME/bin`？
4. JDK 9 之后为什么不建议配置 `CLASSPATH`？
5. MySQL 安装完成后，`root` 账号为什么不能直接用于远程连接？
6. 远程连接 MySQL 失败，应从哪三层依次排查？
7. 修改 Nginx 配置后，为什么必须先执行 `nginx -t` 再 reload？
8. `proxy_pass` 末尾有无斜杠对转发路径有什么影响？
9. `&` 与 `nohup` 在后台运行中的分工分别是什么？为什么只写 `&` 不够？
10. `kill` 默认发送什么信号？什么情况下才使用 `kill -9`？

---

## 附录：待归类条目

> [!note] 归属说明
> 以下两条原在本文大纲的「软件安装」段落末尾，但内容属于 vi / vim 编辑器的命令模式操作，与安装部署无关。相关命令已在《二、Linux(二)》「六、文本编辑」中完整列出，此处仅保留索引，避免主题混杂。

- `Esc` 后按 `u`：在命令模式下撤销上一步操作，`u` 即 undo；对应《二、Linux(二)》6.3 常用编辑操作中的撤销条目
- `Esc` 后按 `o`：在命令模式下于当前行下方新开一行并进入插入模式，`o` 即 open；先按 `Esc` 回到命令模式是前提，否则按键会被当作普通字符输入
