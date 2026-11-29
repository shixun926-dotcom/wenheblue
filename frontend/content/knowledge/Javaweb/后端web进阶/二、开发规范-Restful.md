## 目录

- [[#一、REST 风格]]
    - [[#1. 核心思想]]
    - [[#2. REST 的六个特点]]
    - [[#3. 四种请求方式及对应操作]]
    - [[#4. URL 设计规范（正反例）]]
    - [[#5. Spring MVC 中的注解映射]]
- [[#二、Apifox]]
    - [[#1. 定位]]
    - [[#2. 核心功能]]
    - [[#3. 典型使用流程]]
- [[#三、@RestController]]
    - [[#1. 本质：组合注解]]
    - [[#2. 与 @Controller 的区别]]
    - [[#3. 使用示例]]
    - [[#4. 易错点]]
- [[#四、三层架构实际工作原理]]
    - [[#1. 分层职责]]
    - [[#2. 一次请求的完整流转]]
    - [[#3. 代码骨架（以部门管理为例）]]
    - [[#4. 统一响应结果 Result]]
- [[#五、数据封装（MyBatis 结果映射）]]
    - [[#1. 自动封装的前提]]
    - [[#2. 三种解决方案对比]]
    - [[#3. 手动结果映射 resultMap]]
    - [[#4. 起别名]]
    - [[#5. 开启驼峰命名]]
    - [[#6. 易错点汇总]]
- [[#六、前后端联调]]
    - [[#1. 同源策略与跨域]]
    - [[#2. 前端工程如何访问到后端 Tomcat]]
    - [[#3. Nginx 反向代理]]
- [[#七、JWT 一定比 Cookie 好吗？]]
    - [[#1. 对比表]]
    - [[#2. 使用场景建议]]
    - [[#3. JWT 使用注意]]
- [[#八、面试速记 & 易错点]]
    - [[#速记]]
    - [[#易错清单]]

---

## 一、REST 风格

### 1. 核心思想

REST（Representational State Transfer，表述性状态转移）是一种 **架构风格**，不是协议也不是标准。核心是：**用 URL 定位资源，用 HTTP 方法表达操作**。

一句话记忆：**URL 里只有名词，动作交给 HTTP 方法。**

### 2. REST 的六个特点

| 特点 | 说明 |
| --- | --- |
| 资源导向 | 一切皆资源，URL 用名词（推荐复数），如 `/users`、`/depts` |
| 统一接口 | 统一用 GET/POST/PUT/DELETE 表达增删改查 |
| 无状态 | 每个请求自带完整信息，服务端不保存会话上下文，便于水平扩展 |
| 表述性 | 资源本身与表现形式分离，同一资源可返回 JSON / XML |
| 可缓存 | GET 请求可被浏览器、CDN、代理缓存 |
| 分层系统 | 客户端无需知道中间是否有网关、代理、负载均衡 |

### 3. 四种请求方式及对应操作

| 请求方式 | 语义 | 典型 URL | 幂等性 | 安全性 |
| --- | --- | --- | --- | --- |
| GET | 查询 | `GET /users`、`GET /users/1` | 幂等 | 安全（不改数据） |
| POST | 新增 | `POST /users` | 非幂等 | 不安全 |
| PUT | 修改（全量覆盖） | `PUT /users/1` | 幂等 | 不安全 |
| DELETE | 删除 | `DELETE /users/1` | 幂等 | 不安全 |
| PATCH | 局部更新（补充） | `PATCH /users/1` | 通常非幂等 | 不安全 |

> **幂等**：执行一次和执行 N 次，对服务器资源的状态影响相同。
> **PUT vs PATCH**：PUT 要求提交完整对象（未传字段可能被置空），PATCH 只提交要改的字段。

### 4. URL 设计规范（正反例）

| 场景 | ❌ 不推荐 | ✅ 推荐 |
| --- | --- | --- |
| 查询全部 | `/getAllUsers` | `GET /users` |
| 查询单个 | `/getUserById?id=1` | `GET /users/1` |
| 新增 | `/addUser` | `POST /users` |
| 修改 | `/updateUser` | `PUT /users/1` |
| 删除 | `/deleteUser?id=1` | `DELETE /users/1` |
| 分页查询 | `/userList?page=1` | `GET /users?page=1&pageSize=10` |

补充约定：
- 资源名用**复数名词**，层级不超过 3 层：`/users/1/orders`
- 过滤、排序、分页用 **Query 参数**，不要塞进路径
- 路径全小写，单词间用 `-`，不用下划线

### 5. Spring MVC 中的注解映射

```java
@RestController
@RequestMapping("/users")
public class UserController {

    @GetMapping              // GET /users
    public Result list() { ... }

    @GetMapping("/{id}")     // GET /users/1
    public Result getById(@PathVariable Integer id) { ... }

    @PostMapping             // POST /users
    public Result save(@RequestBody User user) { ... }

    @PutMapping("/{id}")     // PUT /users/1
    public Result update(@PathVariable Integer id, @RequestBody User user) { ... }

    @DeleteMapping("/{id}")  // DELETE /users/1
    public Result delete(@PathVariable Integer id) { ... }
}
```

| 注解 | 等价写法 |
| --- | --- |
| `@GetMapping` | `@RequestMapping(method = RequestMethod.GET)` |
| `@PostMapping` | `@RequestMapping(method = RequestMethod.POST)` |
| `@PutMapping` | `@RequestMapping(method = RequestMethod.PUT)` |
| `@DeleteMapping` | `@RequestMapping(method = RequestMethod.DELETE)` |

参数接收三件套：

| 注解 | 来源 | 适用 |
| --- | --- | --- |
| `@PathVariable` | URL 路径 | `/users/{id}` |
| `@RequestParam` | Query / 表单 | `?page=1&pageSize=10` |
| `@RequestBody` | 请求体 JSON | POST / PUT 提交对象 |

---

## 二、Apifox

### 1. 定位

Apifox = **API 文档 + 接口调试 + Mock + 自动化测试** 一体化工具，可以理解为 `Postman + Swagger + Mock + JMeter` 的集合。

### 2. 核心功能

| 功能 | 作用 |
| --- | --- |
| 接口设计 | 定义方法、路径、参数、请求体、响应结构 |
| 接口调试 | 类似 Postman 发请求，支持环境变量、前置/后置脚本 |
| Mock 数据 | 后端接口没写好时，前端可先按 Mock 联调 |
| 自动生成文档 | 根据定义生成在线文档，支持分享 |
| 自动化测试 | 用例编排、断言、批量回归 |
| 导入导出 | 支持 OpenAPI(Swagger)、Postman、YAPI 等格式 |

### 3. 典型使用流程

```
新建项目 → 定义接口 → 调试接口 → 保存成功示例
        → 生成文档 → 前端按文档开发（Mock）→ 联调 → 回归测试
```

> 好处：**前后端并行开发**。接口契约先定，前端不用等后端写完。

---

## 三、@RestController

### 1. 本质：组合注解

```java
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Controller
@ResponseBody
public @interface RestController { }
```

即 `@RestController = @Controller + @ResponseBody`。

### 2. 与 @Controller 的区别

| 对比项 | @Controller | @RestController |
| --- | --- | --- |
| 返回值处理 | 默认当**视图名**，交给 ViewResolver 解析 | 返回值经 HttpMessageConverter 转为 **JSON** 写入响应体 |
| 典型用途 | 传统 MVC 返回 JSP / Thymeleaf 页面 | 前后端分离，返回 JSON 数据 |
| 是否需要 @ResponseBody | 需要（方法或类上加） | 不需要，已内置 |
| 返回 String | 跳转到名为该字符串的页面 | 直接返回该字符串内容 |

### 3. 使用示例

```java
@RestController
@RequestMapping("/depts")
public class DeptController {

    @Autowired
    private DeptService deptService;

    @GetMapping
    public Result list() {
        return Result.success(deptService.list());
    }
}
```

### 4. 易错点

- `@RestController` 方法返回 `String` 时，得到的是 `"hello"`（带引号的 JSON 字符串），不是页面。想返回纯文本需 `produces = MediaType.TEXT_PLAIN_VALUE`。
- 如果类上用了 `@Controller` 又想返回 JSON，必须在方法上加 `@ResponseBody`。
- 返回对象必须有无参构造 + getter，否则 Jackson 序列化可能失败或字段丢失。

---

## 四、三层架构实际工作原理

### 1. 分层职责

| 层 | 常见命名 | 职责 | 常用注解 |
| --- | --- | --- | --- |
| 表现层 / 控制层 | Controller | 接收请求、参数解析与校验、调用 Service、封装统一响应 | `@RestController`、`@RequestMapping` |
| 业务逻辑层 | Service | 业务规则、事务控制、组合多个 Mapper、DTO/PO 转换 | `@Service`、`@Transactional` |
| 数据访问层 | Mapper / DAO | 与数据库交互，执行 SQL，返回 PO | `@Mapper`、`@Select` 或 XML |
[[PO与DTO]]
### 2. 一次请求的完整流转

```mermaid
flowchart LR
    A[浏览器/前端] --> B[Nginx 反向代理]
    B --> C[Tomcat]
    C --> D[Filter 过滤器]
    D --> E[DispatcherServlet]
    E --> F[HandlerMapping 找到 Controller]
    F --> G[Controller 表现层]
    G --> H[Service 业务层]
    H --> I[Mapper 数据层]
    I --> J[(MySQL)]
    J --> I --> H --> G
    G --> K[封装 Result]
    K --> L[Jackson 序列化为 JSON]
    L --> A
```

### 3. 代码骨架（以部门管理为例）

```java
// 表现层
@RestController
@RequestMapping("/depts")
public class DeptController {
    @Autowired
    private DeptService deptService;

    @GetMapping
    public Result list() {
        return Result.success(deptService.list());
    }

    @DeleteMapping("/{id}")
    public Result delete(@PathVariable Integer id) {
        deptService.deleteById(id);
        return Result.success();
    }
}

// 业务层
@Service
public class DeptServiceImpl implements DeptService {
    @Autowired
    private DeptMapper deptMapper;

    @Override
    public List<Dept> list() {
        return deptMapper.list();
    }

    @Override
    @Transactional
    public void deleteById(Integer id) {
        deptMapper.deleteById(id);
    }
}

// 数据层
@Mapper
public interface DeptMapper {
    @Select("select id, name, create_time, update_time from dept")
    List<Dept> list();

    @Delete("delete from dept where id = #{id}")
    void deleteById(Integer id);
}
```

### 4. 统一响应结果 Result

```java
public class Result<T> {
    private Integer code;   // 1 成功，0 失败
    private String msg;
    private T data;

    public static <T> Result<T> success(T data) {
        Result<T> r = new Result<>();
        r.code = 1;
        r.msg = "success";
        r.data = data;
        return r;
    }

    public static Result success() {
        return success(null);
    }

    public static Result error(String msg) {
        Result r = new Result();
        r.code = 0;
        r.msg = msg;
        return r;
    }
}
```

> 分层原则：**Controller 不写业务，Service 不碰 HttpServletRequest，Mapper 只做 SQL。**
> 数据对象区分：**PO**（对应表）、**DTO**（接收前端参数）、**VO**（返回前端展示）。

---

## 五、数据封装（MyBatis 结果映射）

[[MyBatis 映射机制详解]]

### 1. 自动封装的前提

**实体类属性名 == 查询结果列名**（大小写不敏感，类型可转换），MyBatis 会通过 setter 自动赋值。

```java
public class Dept {
    private Integer id;
    private String name;
    private LocalDateTime createTime;   // 对应列 create_time ❌ 不一致
    private LocalDateTime updateTime;   // 对应列 update_time ❌ 不一致
}
```

`id`、`name` 能自动封装，`createTime`、`updateTime` 封装不上 → 值为 `null`。

### 2. 三种解决方案对比

| 方案 | 原理 | 适用场景 | 优点 | 缺点 |
| --- | --- | --- | --- | --- |
| 起别名 | SQL 中 `as` 改列名 | 单表、少量字段不一致 | 简单直接 | SQL 冗长，多表时难维护 |
| 开启驼峰命名 | 下划线自动转驼峰 | 数据库下划线、Java 驼峰规范 | 一次配置全局生效 | 只解决下划线→驼峰 |
| resultMap 手动映射 | 显式声明 column → property | 多表联查、字段名完全不同、字段重名 | 灵活、可复用、支持复杂映射 | 需额外配置 |

### 3. 手动结果映射 resultMap

```xml
<resultMap id="deptMap" type="com.example.pojo.Dept">
    <id     property="id"         column="id"/>
    <result property="name"       column="dept_name"/>
    <result property="createTime" column="create_time"/>
    <result property="updateTime" column="update_time"/>
</resultMap>

<select id="list" resultMap="deptMap">
    select id, dept_name, create_time, update_time from dept
</select>
```

注解版：

```java
@Results(id = "deptMap", value = {
    @Result(column = "id",         property = "id", id = true),
    @Result(column = "dept_name",  property = "name"),
    @Result(column = "create_time", property = "createTime"),
    @Result(column = "update_time", property = "updateTime")
})
@Select("select id, dept_name, create_time, update_time from dept")
List<Dept> list();
```

- `<id>` 用于主键，可提升 MyBatis 缓存与关联映射效率
- 可复用：`<select resultMap="deptMap">` 或 `@ResultMap("deptMap")`

### 4. 起别名

```sql
select id,
       dept_name  as name,
       create_time as createTime,
       update_time as updateTime
from dept
```

> 注意：MySQL 中别名加不加引号都行，但别写成 `'createTime'` 单引号字符串，某些严格模式下会有问题，建议不加或使用反引号。
> `as` 之后的别名若为驼峰，**不需要**开启驼峰命名也能匹配。

### 5. 开启驼峰命名

```yaml
# application.yml
mybatis:
  configuration:
    map-underscore-to-camel-case: true
```

或 `application.properties`：

```properties
mybatis.configuration.map-underscore-to-camel-case=true
```

开启后 `create_time → createTime`、`user_name → userName` 自动映射。

### 6. 易错点汇总

- 驼峰命名**只解决下划线转驼峰**，`dept_name → name` 这种仍需别名或 resultMap。
- 使用 `resultMap` 时，映射关系以你写的为准，驼峰配置不再自动生效。
- 多表联查字段重名，必须用别名区分，否则后一个字段会覆盖前一个。
- 使用 `select *` 时无法预知列顺序，建议显式列出字段。
- 属性要有 **setter**，否则 MyBatis 无法赋值（Lombok `@Data` 可解决）。
- `@Select` 注解 + `resultMap` 需搭配 `@Results`，两者不要混用 XML 和注解导致不生效。

---

## 六、前后端联调

### 1. 同源策略与跨域

**同源 = 协议 + 域名 + 端口 三者完全相同。**

| 前端地址 | 后端地址 | 是否跨域 |
| --- | --- | --- |
| `http://localhost:5173` | `http://localhost:8080` | ✅ 端口不同，跨域 |
| `http://localhost:8080` | `http://localhost:8080` | ❌ 同源 |
| `https://a.com` | `http://a.com` | ✅ 协议不同，跨域 |

> 关键认知：跨域是**浏览器**的拦截行为。请求其实已经到达服务器、服务器也已返回，只是浏览器不把响应交给 JS。所以「后端收不到参数」和「跨域」是两回事。

三种解决方式：

| 方式 | 使用阶段 | 说明 |
| --- | --- | --- |
| Vite / Webpack 开发代理 | 开发环境 | 前端 devServer 转发，最简单 |
| Nginx 反向代理 | 生产环境 | 前后端统一域名，彻底消除跨域 |
| 后端 CORS | 任意 | `@CrossOrigin` 或 `WebMvcConfigurer#addCorsMappings` |

### 2. 前端工程如何访问到后端 Tomcat

开发阶段，前端跑在 `5173`，后端跑在 `8080`。如果不做代理，浏览器直接请求 `http://localhost:8080` 会跨域。

所以让前端请求**自己的源**，再由 devServer 转发：

```js
// vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',  // 后端地址
        changeOrigin: true,               // 修改请求头 Host 为目标地址
        rewrite: path => path.replace(/^\/api/, '')  // 去掉 /api 前缀
      }
    }
  }
})
```

```js
// axios 封装
const request = axios.create({ baseURL: '/api', timeout: 5000 })
```

请求 `/api/depts` → devServer 转发为 `http://localhost:8080/depts`，浏览器视角始终同源。

### 3. Nginx 反向代理

生产环境前端打包成静态资源，由 Nginx 托管；接口请求也由 Nginx 转发给 Tomcat。这样浏览器只认一个域名，跨域问题消失。

**正向代理 vs 反向代理**：

| 类型 | 代表对象 | 例子 |
| --- | --- | --- |
| 正向代理 | 代表**客户端** | 科学上网、公司统一出口 |
| 反向代理 | 代表**服务端** | Nginx 转发到 Tomcat 集群 |

#### 3.1 location —— 匹配规则

```nginx
location [修饰符] 匹配模式 {
    ...
}
```

| 修饰符 | 含义 | 优先级 |
| --- | --- | --- |
| `=` | 精确匹配 | 最高 |
| `^~` | 前缀匹配，命中后不再查正则 | 次高 |
| `~` | 正则匹配，区分大小写 | 按配置顺序 |
| `~*` | 正则匹配，不区分大小写 | 按配置顺序 |
| 无 | 普通前缀匹配，取最长 | 最低 |

```nginx
location = /login { ... }        # 只匹配 /login
location ^~ /static/ { ... }     # 匹配 /static/ 开头，不再走正则
location ~ \.(jpg|png|css|js)$ { ... }
location / { ... }               # 兜底
```

#### 3.2 rewrite —— URL 重写

```nginx
rewrite 正则表达式 替换目标 [flag];
```

| flag | 含义 |
| --- | --- |
| `last` | 重写后**重新匹配** location（内部重定向） |
| `break` | 重写后**不再匹配**，在本 location 继续处理 |
| `redirect` | 返回 302 临时重定向 |
| `permanent` | 返回 301 永久重定向 |

```nginx
# 把 /api/xxx 重写为 /xxx
rewrite ^/api/(.*)$ /$1 break;

# 旧地址跳新地址（对外可见）
rewrite ^/old/(.*)$ /new/$1 permanent;
```

#### 3.3 proxy_pass —— 转发（重点：尾斜杠）

| 写法 | 行为 |
| --- | --- |
| `proxy_pass http://backend;` | **不带 URI**，原样转发完整请求 URI |
| `proxy_pass http://backend/;` | **带 URI**，把 location 匹配到的前缀替换为 `/` |

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080/;
}
# 请求 /api/depts  →  http://127.0.0.1:8080/depts
```

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080;
}
# 请求 /api/depts  →  http://127.0.0.1:8080/api/depts
```

> 记忆口诀：**proxy_pass 后面有 `/`，路径就被「吃掉」一截；没有 `/`，路径原样带过去。**

#### 3.4 完整生产配置示例

```nginx
upstream tomcat_server {
    # ip_hash;                 # 同一 IP 固定同一台
    # least_conn;              # 最少连接优先
    server 192.168.1.101:8080 weight=3;
    server 192.168.1.102:8080 weight=1;
    server 192.168.1.103:8080 backup;   # 备用机
}

server {
    listen 80;
    server_name www.example.com;

    # 前端静态资源
    location / {
        root  /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;   # 解决 history 路由刷新 404
    }

    # 接口反向代理
    location /api/ {
        proxy_pass http://tomcat_server/;

        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 5s;
        proxy_read_timeout    30s;
    }

    # 静态资源缓存
    location ~* \.(jpg|png|css|js)$ {
        expires 7d;
    }
}
```

#### 3.5 负载均衡策略

| 策略 | 配置 | 说明 |
| --- | --- | --- |
| 轮询（默认） | 无需配置 | 按顺序分发 |
| 加权轮询 | `weight=3` | 性能好的机器多分配 |
| IP 哈希 | `ip_hash;` | 同一 IP 固定同一台，解决 Session 问题 |
| 最少连接 | `least_conn;` | 优先发给当前连接最少的 |
| 响应时间 | `fair;`（第三方） | 按响应时间分配 |

#### 3.6 反向代理的优势

| 优势 | 说明 |
| --- | --- |
| 负载均衡 | 多台 Tomcat 分摊压力，支持横向扩容 |
| 安全 | 隐藏后端真实 IP 与端口；统一做 HTTPS、WAF、限流、黑名单 |
| 灵活 | 动静分离、URL 重写、灰度发布、A/B 测试、统一跨域处理 |
| 性能 | 静态资源直接返回、gzip 压缩、缓存、连接池复用 |
| 高可用 | 后端故障自动转移（`backup`、健康检查） |

---

## 七、JWT 一定比 Cookie 好吗？

**先纠正一个概念**：JWT 是**令牌格式**，Cookie 是**存储/传输机制**，两者不是同一维度的对立关系。真正要对比的是 **Session + Cookie** 与 **JWT Token**。

### 1. 对比表

| 维度 | Session + Cookie | JWT |
| --- | --- | --- |
| 状态 | 有状态，服务端存 Session | 无状态，服务端不存 |
| 存储位置 | Cookie 存 sessionId | 客户端存 Token（localStorage / Cookie） |
| 扩展性 | 多节点需共享 Session（Redis / ip_hash） | 天然适合分布式、微服务 |
| 注销 / 踢人 | 服务端删 Session 立即失效 | 无法主动失效，需黑名单或短过期 |
| 体积 | 很小（一个 ID） | 较大（Header+Payload+Signature） |
| 跨域 | Cookie 受同源策略限制 | 放 Header 里，跨域友好 |
| 移动端 | 不友好 | 友好 |
| 主要风险 | CSRF | XSS（存 localStorage 时）、泄露后无法撤销 |
| 服务端压力 | 每次要查 Session 存储 | 只做签名校验，CPU 换 IO |

### 2. 使用场景建议

| 场景 | 推荐方案 |
| --- | --- |
| 传统单体后台、需要强制下线、会话数据不大 | Session + Cookie（简单可控） |
| 前后端分离、App / 小程序多端 | JWT |
| 微服务、开放 API、第三方接入 | JWT（无状态、易校验） |
| 对安全要求极高、需要实时吊销 | Session，或 JWT + Redis 黑名单 |
| 既要无状态又要防 XSS | JWT 放 **HttpOnly + Secure + SameSite** Cookie |

### 3. JWT 使用注意

- JWT 的 Payload 只是 **Base64 编码，不是加密**，绝不能放密码等敏感信息。
- 必须走 HTTPS。
- 设置合理过期时间，配合 **Refresh Token** 续期。
- 服务端校验 `alg`，防止 `alg: none` 攻击。
- 标准传输方式：`Authorization: Bearer <token>`。

> **结论**：没有绝对更好，只有更合适。JWT 解决的是「服务端无状态 + 跨端跨域」，代价是「不可撤销 + 体积大」；Session 解决的是「可控可撤销」，代价是「有状态 + 需要共享存储」。

---

## 八、面试速记 & 易错点

### 速记

- REST：**URL 表资源，方法表动作，无状态可缓存。**
- `@RestController` = `@Controller` + `@ResponseBody`。
- 三层架构：**Controller 接参校验、Service 业务事务、Mapper 执行 SQL。**
- 封装不上三种解法：**别名、驼峰、resultMap。**
- 跨域本质：**浏览器同源策略拦截响应，不是请求没到。**
- `proxy_pass` 尾斜杠：**有斜杠吃掉前缀，无斜杠原样转发。**
- JWT：**无状态换不可撤销，适合分布式与多端。**

### 易错清单

- `@RestController` 返回 `String` 得到的是 JSON 字符串而非页面。
- 开启驼峰命名后，`dept_name → name` 这类仍映射不上。
- 使用 `resultMap` 时，驼峰配置对该映射不再自动生效。
- `@PathVariable` 与 `@RequestParam` 混用导致 400。
- Nginx `try_files` 缺失，Vue history 模式刷新 404。
- `proxy_pass` 少写或多写尾斜杠导致 404。
- 跨域配置了 `allowCredentials(true)` 却用 `allowedOrigins("*")`，浏览器直接拒绝。
- JWT 存 localStorage 需防 XSS，存 Cookie 需防 CSRF（配 SameSite）。

