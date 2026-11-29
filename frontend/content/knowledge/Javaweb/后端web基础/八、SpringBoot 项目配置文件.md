## 目录

- [[#速查表]]
- [[#一、为什么需要配置文件]]
- [[#二、properties 语法]]
    - [[#1. 基本写法]]
    - [[#2. 语法规则]]
    - [[#3. 列表与 Map]]
- [[#三、YAML 语法]]
    - [[#2. 核心规则]]
    - [[#3. 数据类型]]
    - [[#4. 特殊字符与坑]]
- [[#四、properties vs YAML 对比]]
- [[#五、配置文件加载位置与优先级]]
    - [[#1. 默认搜索位置]]
    - [[#2. 外部化配置优先级（高 → 低，节选常用）]]
    - [[#3. 改变加载位置]]
- [[#六、多环境配置]]
    - [[#1. 多文件方式（最常用）]]
    - [[#2. 单文件多文档方式（2.4+）]]
    - [[#3. profile 分组与包含]]
    - [[#4. 激活方式优先级]]
- [[#七、读取配置的三种方式]]
    - [[#1. `@Value` —— 单个注入|1. @Value —— 单个注入]]
    - [[#2. `@ConfigurationProperties` —— 批量绑定（推荐）|2. @ConfigurationProperties —— 批量绑定（推荐）]]
    - [[#3. `Environment` —— 编程式获取|3. Environment —— 编程式获取]]
    - [[#4. 三者对比]]
    - [[#5. 配置校验]]
- [[#八、进阶特性]]
    - [[#1. 松散绑定（Relaxed Binding）]]
    - [[#2. 占位符与默认值]]
    - [[#3. 随机值]]
    - [[#4. 引用其他属性]]
    - [[#5. 配置加密]]
    - [[#6. 配置热更新]]
- [[#九、常用配置速查]]
- [[#十、常见坑]]
- [[#十一、面试速记]]

---

> 关键词：`properties`、`yaml`、`yml` —— 三者都是 Spring Boot 的**外部化配置**文件格式，用来把端口、数据源、日志级别等易变内容从代码里剥离出来。

## 速查表

| 项目 | properties | YAML（.yml / .yaml） |
|---|---|---|
| 全称 | Java Properties | YAML Ain't Markup Language |
| 层级表达 | 前缀点号 `a.b.c` | 缩进 |
| 可读性 | 一般，前缀重复 | 好，结构直观 |
| 列表 | `list[0]=a` | `- a` |
| 注释 | `#` 或 `!` | `#` |
| 编码 | 传统 ISO-8859-1 | UTF-8 |
| 多文档 | 不支持 | `---` 分隔 |
| Spring Boot 推荐 | 兼容 | **新项目首选** |

---

## 一、为什么需要配置文件

- **同一份代码，多环境部署**：开发连本地库，生产连线上库，不该改代码。
- **运维可调**：端口、线程数、日志级别上线后可能要改。
- **约定优于配置**：Spring Boot 大量自动配置都从配置文件读取开关。

Spring Boot 启动时会按约定自动加载：

```
src/main/resources/
├── application.properties     ← 或
├── application.yml            ← 或
└── application.yaml
```

打包后它们位于 classpath 根目录 `BOOT-INF/classes/` 下。

> `.yml` 与 `.yaml` **完全等价**，只是后缀长短不同，推荐统一用 `.yml`。

---

## 二、properties 语法

### 1. 基本写法

```properties
server.port=8080
spring.application.name=demo

spring.datasource.url=jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
spring.datasource.username=root
spring.datasource.password=123456
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

### 2. 语法规则

| 规则 | 说明 |
|---|---|
| 分隔符 | `=` 或 `:` 都可以，`key value`（空格）也支持 |
| 空格 | 分隔符两侧空格会被忽略 |
| 注释 | 行首 `#` 或 `!` |
| 续行 | 行尾 `\` |
| 转义 | `\:` `\=` `\\` `\n` `\t` |
| 编码 | 传统按 ISO-8859-1 读，中文需 `\u4E2D\u6587` 或显式指定 UTF-8 |
| 大小写 | key 区分大小写 |

### 3. 列表与 Map

```properties
# List：下标必须从 0 开始且连续
app.servers[0]=dev
app.servers[1]=test
app.servers[2]=prod

# Map
app.map.k1=v1
app.map.k2=v2
```

> properties 表达层级很啰嗦，`spring.datasource` 要重复写四遍，这也是 YAML 出现的原因。

---

## 三、YAML 语法

### 1. 基本写法

```yaml
server:
  port: 8080

spring:
  application:
    name: demo
  datasource:
    url: jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
```

### 2. 核心规则

| 规则 | 说明 |
|---|---|
| 缩进 | **只能用空格**，不能用 Tab；同级缩进必须一致 |
| 冒号 | `key: value`，**冒号后必须有空格** |
| 大小写 | 敏感 |
| 注释 | `#` |
| 字符串引号 | 一般可省略；含特殊字符、以 0 开头、`on/off/yes/no` 时建议加引号 |
| 多文档 | `---` 分隔 |
| 文档结束 | `...`（极少用） |

### 3. 数据类型

```yaml
# 标量
name: tom
age: 18
price: 9.9
enabled: true
empty: null

# 字符串（单引号不转义，双引号支持 \n 等转义）
path: 'C:\data\app'
msg: "hello\nworld"

# 列表
servers:
  - dev
  - test
  - prod

# 行内列表
servers: [dev, test, prod]

# 对象
db:
  url: jdbc:mysql://localhost:3306/demo
  username: root

# 行内对象
db: {url: jdbc:mysql://localhost:3306/demo, username: root}

# 多行字符串
desc: |
  第一行
  第二行        # | 保留换行

desc2: >
  第一行
  第二行        # > 折叠成一行
```

### 4. 特殊字符与坑

```yaml
# 密码含 # 时，前面有空格会被当注释
password: "abc#123"      # ✅ 加引号

# YAML 1.1 中 on/off/yes/no 会被解析为布尔
flag: "on"               # ✅ 想当字符串必须加引号

# 值以 0 开头会被当八进制或报错
code: "007"              # ✅
```

---

## 四、properties vs YAML 对比

| 维度 | properties | YAML |
|---|---|---|
| 层级表达 | 点号前缀 | 缩进 |
| 冗余度 | 高，前缀重复 | 低 |
| 可读性 | 扁平，长配置难看出结构 | 树形，结构清晰 |
| 列表支持 | `list[0]`，下标中断会报错 | 原生 `-` |
| 注释 | `#` / `!` | `#` |
| 编码 | ISO-8859-1，中文易乱码 | UTF-8 |
| 多环境多文档 | 需多个文件 | 单文件 `---` 搞定 |
| 解析速度 | 略快 | 略慢（可忽略） |
| 出错概率 | 低 | 缩进、冒号空格易错 |
| 适用 | 简单配置、遗留项目 | **主流选择** |

> 两者**同时存在**时怎么办？Spring Boot 2.4 起按 `properties → xml → yml → yaml` 顺序加载，**后加载覆盖先加载**，即 yml 会覆盖 properties 的同名项；2.4 之前则是 properties 优先。无论哪个版本，都**不建议同时放两份**，排查问题时会非常痛苦。

---

## 五、配置文件加载位置与优先级

### 1. 默认搜索位置

```
file:./config/                ← 项目根目录下的 config 目录
file:./                       ← 项目根目录
classpath:/config/            ← resources/config
classpath:/                   ← resources 根
```

优先级**从上到下递减**，即 jar 外部 > jar 内部、config 目录 > 根目录。

### 2. 外部化配置优先级（高 → 低，节选常用）

| 优先级 | 来源 |
|---|---|
| 1 | 命令行参数 `--server.port=9090` |
| 2 | `SPRING_APPLICATION_JSON` |
| 3 | ServletConfig / ServletContext 参数 |
| 4 | JNDI `java:comp/env` |
| 5 | Java 系统属性 `-Dserver.port=9090` |
| 6 | 操作系统环境变量 `SERVER_PORT=9090` |
| 7 | `random.*` 随机值 |
| 8 | jar 外 `application-{profile}.yml` |
| 9 | jar 内 `application-{profile}.yml` |
| 10 | jar 外 `application.yml` |
| 11 | jar 内 `application.yml` |
| 12 | `@PropertySource` |
| 13 | `SpringApplication.setDefaultProperties` |

记忆口诀：**命令行 > 环境变量 > 系统属性 > profile 文件 > 主文件 > 默认值**。

### 3. 改变加载位置

```properties
# 完全替换默认搜索路径（慎用，会让默认的 application.yml 失效）
spring.config.location=classpath:/default/,file:./config/

# 追加，保留默认
spring.config.additional-location=file:/opt/app/

# 改文件名
spring.config.name=myapp

# 导入其他配置（2.4+）
spring.config.import=classpath:db.yml,optional:file:./secret.yml
```

---

## 六、多环境配置

### 1. 多文件方式（最常用）

```
resources/
├── application.yml           # 公共配置
├── application-dev.yml       # 开发
├── application-test.yml      # 测试
└── application-prod.yml      # 生产
```

`application.yml`：

```yaml
spring:
  application:
    name: demo
  profiles:
    active: dev       # 激活 dev，application-dev.yml 自动加载
```

`application-dev.yml`：

```yaml
server:
  port: 8081
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/demo_dev
```

> `application-{profile}.yml` 的属性**优先级高于** `application.yml`，同名 key 会被覆盖。

### 2. 单文件多文档方式（2.4+）

```yaml
spring:
  application:
    name: demo
  profiles:
    active: dev

---
spring:
  config:
    activate:
      on-profile: dev
server:
  port: 8081

---
spring:
  config:
    activate:
      on-profile: prod
server:
  port: 80
```

- 2.4 之前用 `spring.profiles: dev`；
- 2.4 起改为 `spring.config.activate.on-profile: dev`；
- `spring.profiles.active` **不能写在 profile 专属文档里**，会抛 `InactiveConfigDataAccessException`。

### 3. profile 分组与包含

```yaml
spring:
  profiles:
    active: prod
    group:
      prod: proddb,prodmq    # 激活 prod 时同时激活这两个
```

### 4. 激活方式优先级

| 方式 | 示例 |
|---|---|
| 命令行 | `java -jar app.jar --spring.profiles.active=prod` |
| 环境变量 | `SPRING_PROFILES_ACTIVE=prod` |
| 系统属性 | `-Dspring.profiles.active=prod` |
| 配置文件 | `spring.profiles.active: prod` |

---

## 七、读取配置的三种方式

### 1. `@Value` —— 单个注入

```java
@Component
public class DemoService {

    @Value("${server.port}")
    private int port;

    @Value("${app.name:unknown}")     // 冒号后是默认值
    private String name;

    @Value("${app.servers[0]}")
    private String firstServer;
}
```

- 适合少量、零散的配置；
- 不支持松散绑定、复杂对象；
- 不支持 SpEL 以外的复杂表达式 → 支持 `#{...}` SpEL。

### 2. `@ConfigurationProperties` —— 批量绑定（推荐）

```yaml
app:
  name: demo
  port: 8080
  servers:
    - dev
    - test
  db:
    url: jdbc:mysql://localhost:3306/demo
    username: root
```

```java
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String name;
    private int port;
    private List<String> servers = new ArrayList<>();
    private Db db = new Db();

    // getter / setter 必须提供
    public static class Db {
        private String url;
        private String username;
        // getter / setter
    }
}
```

需要注册为 Bean，三种方式任选：

```java
@Component                                        // 方式一
@EnableConfigurationProperties(AppProperties.class) // 方式二：加在配置类上
@ConfigurationPropertiesScan                      // 方式三：扫描包
```

### 3. `Environment` —— 编程式获取

```java
@Service
public class EnvService {

    @Autowired
    private Environment env;

    public void print() {
        String port = env.getProperty("server.port");
        String name = env.getProperty("app.name", "default");
    }
}
```

### 4. 三者对比

| 维度 | `@Value` | `@ConfigurationProperties` | `Environment` |
|---|---|---|---|
| 粒度 | 单个属性 | 一组属性 | 任意 key |
| 松散绑定 | ❌ | ✅ | ❌ |
| 复杂类型（List/Map/对象） | 有限 | ✅ | ❌ |
| SpEL | ✅ `#{...}` | ❌ | ❌ |
| 数据校验 | 弱 | ✅ JSR-303 | ❌ |
| 类型安全 | 弱 | 强 | 弱 |
| 适用场景 | 临时取值 | **业务配置类** | 动态判断 |

### 5. 配置校验

```java
@Validated
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    @NotBlank
    private String name;

    @Min(1) @Max(65535)
    private int port;
}
```

启动时校验失败会直接抛 `BindValidationException`，**快速失败**，比线上才发现好。

---

## 八、进阶特性

### 1. 松散绑定（Relaxed Binding）

以下写法都能绑定到 Java 字段 `myName`：

| 配置文件写法 | 说明 |
|---|---|
| `app.my-name` | kebab-case，**推荐** |
| `app.myName` | camelCase |
| `app.my_name` | snake_case |
| `APP_MY_NAME` | 环境变量大写 |

> 环境变量映射规则：`.` → `_`，去掉 `-`，全大写。如 `spring.datasource.url` → `SPRING_DATASOURCE_URL`。

### 2. 占位符与默认值

```yaml
app:
  name: demo
  desc: ${app.name}-${server.port:8080}
  home: ${USER_HOME:/tmp}
```

### 3. 随机值

```yaml
app:
  secret: ${random.value}
  uuid: ${random.uuid}
  number: ${random.int}
  port: ${random.int(1024,65536)}
  big: ${random.long}
```

### 4. 引用其他属性

```properties
app.host=localhost
app.url=http://${app.host}:8080/api
```

### 5. 配置加密

- 轻量：**Jasypt** `ENC(xxx)` + 启动参数给密钥；
- 企业级：**Nacos / Spring Cloud Config / Apollo** 配置中心，支持灰度、热更新、权限。

### 6. 配置热更新

- `@ConfigurationProperties` + `@RefreshScope`（Spring Cloud）；
- 普通 `@Value` 需要 `@RefreshScope` 才会刷新；
- 原生 Spring Boot 不支持热更新，需重启或引入配置中心。

---

## 九、常用配置速查

```yaml
server:
  port: 8080
  servlet:
    context-path: /api
    encoding:
      charset: UTF-8
  tomcat:
    threads:
      max: 200

spring:
  application:
    name: demo

  datasource:
    url: jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000

  mvc:
    pathmatch:
      matching-strategy: ant_path_matcher

  jackson:
    date-format: yyyy-MM-dd HH:mm:ss
    time-zone: GMT+8
    default-property-inclusion: non_null

  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 100MB

logging:
  level:
    root: info
    com.example: debug
  file:
    name: logs/app.log
  pattern:
    console: "%d{HH:mm:ss} %-5level %logger{36} - %msg%n"

mybatis:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.example.entity
  configuration:
    map-underscore-to-camel-case: true
```

---

## 十、常见坑

| 现象 | 原因 | 解决 |
|---|---|---|
| `while parsing a block mapping` | YAML 用了 Tab 或缩进不齐 | 全部换空格，同级对齐 |
| `could not resolve placeholder` | key 不存在或拼错 | 加默认值 `${x:default}` |
| `@Value` 拿到 null | 用在 static / 构造器阶段 | 改字段注入或用 `@ConfigurationProperties` |
| properties 中文乱码 | ISO-8859-1 读取 | 改 yml，或设 `spring.config.file-encoding=UTF-8` |
| 配置了却没生效 | 被更高优先级覆盖 | 看启动日志 `The following profiles are active`、`Config data` |
| `spring.profiles.active` 报 InactiveConfigDataAccessException | 写在 profile 文档内部 | 移到主文档 |
| 列表只绑定到第一个 | properties 下标不连续 | 从 `[0]` 开始且连续 |
| 密码带 `#` 被截断 | YAML 注释 | 加引号 |
| `on` 变成 `true` | YAML 1.1 布尔识别 | 加引号 |
| 环境变量没生效 | 名称映射错 | 全大写 + `.`→`_` + 去掉 `-` |

---

## 十一、面试速记

- **三种后缀**：`properties`、`yml`、`yaml`，后两者完全等价。
- **加载优先级**：命令行 > 环境变量 > 系统属性 > `application-{profile}` > `application` > 默认值。
- **properties vs yml**：层级表达、编码、列表、多文档；yml 可读性更好，是主流。
- **读取方式**：`@Value` 适合单值；`@ConfigurationProperties` 适合批量 + 松散绑定 + 校验；`Environment` 适合动态获取。
- **松散绑定**：`my-name` / `myName` / `my_name` / `MY_NAME` 等价。
- **多环境**：`spring.profiles.active` 激活，2.4+ 用 `spring.config.activate.on-profile`。
- **热更新**：原生不支持，需 `@RefreshScope` + 配置中心。

---
