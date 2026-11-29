## 目录

- [[#一、SpringBoot Web 入门]]
    - [[#核心优势]]
- [[#二、静态资源与动态资源]]
- [[#三、BS 架构与 CS 架构]]
- [[#四、HTTP 协议]]
    - [[#特点]]
- [[#五、请求协议]]
    - [[#1. 请求数据格式（三部分）]]
    - [[#2. 常见请求头]]
    - [[#3. GET 与 POST 对比]]
- [[#六、获取请求数据]]
- [[#七、响应协议]]
    - [[#1. 响应数据格式（三部分）]]
    - [[#2. 五类状态码]]
    - [[#3. 常见响应头]]
- [[#八、响应数据设置]]
- [[#九、速记小结]]
- [[#常见的 HTTP 状态码]]
- [[#一、五大类别总览]]
- [[#二、1xx 信息响应]]
- [[#三、2xx 成功（重点）]]
- [[#四、3xx 重定向（重点）]]
- [[#五、4xx 客户端错误（重点）]]
- [[#六、5xx 服务器错误（重点）]]
- [[#七、开发中最常遇到的]]

---

## 一、SpringBoot Web 入门

SpringBoot 是 Spring 家族下的一个子项目，可以帮助**快速构建 Spring 应用程序**，简化配置，提高开发效率。

### 核心优势

| 优势 | 说明 |
|---|---|
| 起步依赖 | 通过 starter 一键引入一组相关依赖，版本自动管理 |
| 自动配置 | 根据场景自动完成 Spring 及第三方框架的配置 |
| 内嵌服务器 | 内置 Tomcat 等，无需单独部署 WAR 包，直接运行 main 方法 |
| 简化配置 | 约定优于配置，几乎零 XML |

---

## 二、静态资源与动态资源

| 类型 | 举例 | 特点 |
|---|---|---|
| 静态资源 | HTML、CSS、JS、图片、视频、字体 | 内容固定，请求时直接返回，无需程序处理 |
| 动态资源 | Servlet、Controller、JSP、模板引擎 | 内容随请求参数 / 数据库数据变化，需服务端程序处理 |

**SpringBoot 静态资源默认存放位置**（按优先级）：

- `classpath:/META-INF/resources/`
- `classpath:/resources/`
- `classpath:/static/`
- `classpath:/public/`

默认访问路径为 `/**`，例如 `static/hello.html` 可通过 `http://localhost:8080/hello.html` 访问

---

## 三、BS 架构与 CS 架构

| 对比项 | BS 架构 | CS 架构 |
|---|---|---|
| 全称 | Browser-Server | Client-Server |
| 客户端 | 浏览器 | 需单独安装的客户端软件 |
| 更新维护 | 只更新服务端，客户端无感 | 客户端需频繁升级 |
| 跨平台 | 好（有浏览器即可） | 差（需适配不同系统） |
| 性能/体验 | 相对受限 | 更流畅，可调用本地资源 |
| 典型代表 | 网页版淘宝、京东 | QQ、微信、LOL |

> SpringBoot Web 主要面向 **BS 架构** 的后端开发。

---

## 四、HTTP 协议

HTTP（HyperText Transfer Protocol，超文本传输协议）是浏览器与服务器之间**数据传输的规则**。

### 特点

| 特点 | 说明 |
|---|---|
| 基于 TCP 协议 | 面向连接、安全可靠 |
| 基于请求-响应模型 | 一次请求对应一次响应 |
| 无状态 | 对事务处理没有记忆能力，每次请求-响应相互独立 |

- **优点**：速度快、服务器无状态压力小
- **缺点**：多次请求间**不能共享数据** → 由此引出**会话技术**（Cookie、Session）

---

## 五、请求协议

### 1. 请求数据格式（三部分）

| 组成部分 | 内容 |
|---|---|
| 请求行 | 请求方式、请求路径、协议版本，如 `GET /hello?a=1 HTTP/1.1` |
| 请求头 | 键值对形式，描述客户端信息 |
| 请求体 | 仅在 POST 请求中存在，与请求头之间以**一行空行**分隔 |

### 2. 常见请求头

| 请求头 | 说明 |
|---|---|
| `Host` | 请求的主机名 |
| `User-Agent` | 浏览器版本、操作系统等信息 |
| `Accept` | 浏览器能接收的资源类型 |
| `Accept-Language` | 浏览器偏好的语言 |
| `Accept-Encoding` | 浏览器支持的压缩类型 |
| `Content-Type` | 请求体的数据类型 |
| `Content-Length` | 请求体的大小 |
| `Cookie` | 携带的 Cookie 信息 |
| `Referer` | 请求来源，常用于防盗链 |

### 3. GET 与 POST 对比

| 对比项 | GET | POST |
|---|---|---|
| 参数位置 | 拼接到 URL 后 | 放在请求体中 |
| 请求体 | 无 | 有（上方有一行空行） |
| 安全性 | 参数暴露在 URL 中，较低 | 相对较高 |
| 数据大小 | 受 URL 长度限制 | 理论上无限制 |
| 典型用途 | 查询数据 | 提交 / 修改数据 |

---

## 六、获取请求数据

`HttpServletRequest` 对象封装了**所有的请求信息**，由服务器创建并传入 Servlet 方法。

| 方法 | 作用 |
|---|---|
| `getMethod()` | 获取请求方式 |
| `getRequestURI()` | 获取请求 URI |
| `getQueryString()` | 获取 URL 后的参数 |
| `getProtocol()` | 获取协议版本 |
| `getHeader(name)` | 根据名称获取请求头 |
| `getParameter(name)` | 根据名称获取请求参数 |
| `getParameterValues(name)` | 获取多个值的参数（如复选框） |
| `getReader()` | 获取请求体字符输入流（POST 文本） |
| `getInputStream()` | 获取请求体字节输入流（文件上传） |

```java
@WebServlet("/demo")
public class DemoServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) {
        String method = req.getMethod();              // 请求方式
        String uri = req.getRequestURI();             // 请求 URI
        String agent = req.getHeader("User-Agent");   // 请求头
        String name = req.getParameter("name");       // 请求参数
    }
}
```

> **SpringBoot 中更推荐**用参数注解直接绑定，无需操作 `HttpServletRequest`：
> `@RequestParam`、`@PathVariable`、`@RequestBody`、`@RequestHeader` 等。

---

## 七、响应协议

### 1. 响应数据格式（三部分）

| 组成部分 | 内容 |
|---|---|
| 响应行 | 协议版本 + 状态码 + 状态描述，如 `HTTP/1.1 200 OK` |
| 响应头 | 键值对形式，描述响应信息 |
| 响应体 | 返回给浏览器的实际数据（HTML、JSON、图片等） |

### 2. 五类状态码

| 类别 | 含义 | 常见状态码 |
|---|---|---|
| 1xx | 信息响应 | 继续处理请求 |
| 2xx | 成功 | **200 OK**（请求成功） |
| 3xx | 重定向 | **302**（临时重定向）、**304**（资源未修改，走缓存） |
| 4xx | 客户端错误 | **404**（资源不存在）、**405**（请求方式不支持） |
| 5xx | 服务器错误 | **500**（服务器内部错误） |

### 3. 常见响应头

| 响应头 | 说明 |
|---|---|
| `Content-Type` | 响应体的数据类型（如 `text/html`、`application/json`） |
| `Content-Length` | 响应体的大小 |
| `Location` | 重定向的目标地址（配合 302 使用） |
| `Set-Cookie` | 向浏览器写入 Cookie |
| `Cache-Control` | 缓存策略 |

---

## 八、响应数据设置

通过 `HttpServletResponse` 对象设置响应数据，主要有**两种方式**：

| 方式 | 方法 | 说明 |
|---|---|---|
| 设置响应头 | `setHeader(name, value)` | 手动设置响应头内容 |
| 设置响应体 | `getWriter().write(...)` | 输出字符数据（文本） |
| 设置响应体 | `getOutputStream().write(...)` | 输出字节数据（图片、文件） |

```java
@WebServlet("/resp")
public class RespServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        // 设置响应头
        resp.setHeader("Content-Type", "text/html;charset=utf-8");
        // 设置响应体
        resp.getWriter().write("<h1>Hello SpringBoot</h1>");
    }
}
```

> **注意**：响应状态码和响应头如果没有特殊要求，通常**不手动设定**，服务器会根据请求处理的逻辑自动设置。

> **SpringBoot 中更简洁**：直接用 `@RestController` + 返回对象，Spring 自动序列化为 JSON 并设置响应头。

---

## 九、速记小结

- SpringBoot = 快速构建 Spring 应用 + 简化配置
- 静态资源 → 直接返回；动态资源 → 程序处理
- BS 浏览器访问，CS 需装客户端；SpringBoot Web 主要做 BS
- HTTP 三大特点：基于 TCP、请求-响应、无状态（→ 会话技术）
- 请求三部分：请求行 / 请求头 / 请求体（POST 才有，前有空行）
- 响应三部分：响应行 / 响应头 / 响应体
- 状态码五类：1 信息、2 成功、3 重定向、4 客户端错、5 服务器错
- 请求数据 → `HttpServletRequest`；响应数据 → `HttpServletResponse`





# 常见的 HTTP 状态码

HTTP 状态码由三位数字组成，**第一位数字决定了类别**，共五大类。

## 一、五大类别总览

|类别|含义|说明|
|---|---|---|
|1xx|信息响应|请求已接收，需要继续处理|
|2xx|成功|请求已成功被接收、理解、处理|
|3xx|重定向|需要进一步操作才能完成请求|
|4xx|客户端错误|请求有语法错误或无法完成（问题在客户端）|
|5xx|服务器错误|服务器在处理请求时发生错误（问题在服务端）|

---

## 二、1xx 信息响应

> 实际开发中很少直接接触，属于协议层面的过渡状态。

|状态码|名称|含义|
|---|---|---|
|100|Continue|服务器已收到请求头，客户端可继续发送请求体|
|101|Switching Protocols|协议切换（如升级为 WebSocket）|

---

## 三、2xx 成功（重点）

|状态码|名称|含义|典型场景|
|---|---|---|---|
|**200**|OK|请求成功|最常见的正常响应|
|**201**|Created|资源创建成功|新增数据成功（POST）|
|**204**|No Content|成功但无返回内容|删除成功，无需返回数据|
|**206**|Partial Content|部分内容|断点续传、视频分段加载|

---

## 四、3xx 重定向（重点）

|状态码|名称|含义|典型场景|
|---|---|---|---|
|**301**|Moved Permanently|永久重定向|网站域名更换，SEO 权重转移|
|**302**|Found|临时重定向|未登录跳转到登录页|
|**304**|Not Modified|资源未修改|走浏览器缓存，节省带宽|
|**307**|Temporary Redirect|临时重定向（不改变请求方法）|同 302，但严格保留 POST 方法|

> **301 与 302 的区别**：301 是永久性，浏览器会缓存；302 是临时性，每次都会重新请求原地址。

---

## 五、4xx 客户端错误（重点）

|状态码|名称|含义|典型场景|
|---|---|---|---|
|**400**|Bad Request|请求参数有误|参数格式错误、校验失败|
|**401**|Unauthorized|未认证|未登录 / Token 缺失|
|**403**|Forbidden|已认证但无权限|禁止访问，权限不足|
|**404**|Not Found|资源不存在|路径写错、资源被删|
|**405**|Method Not Allowed|请求方法不支持|用 GET 访问只支持 POST 的接口|
|**415**|Unsupported Media Type|媒体类型不支持|Content-Type 与后端不匹配|
|**429**|Too Many Requests|请求过于频繁|限流|

> **401 与 403 的区别**：401 是**没登录 / 身份未验证**；403 是**登录了但没权限**。

---

## 六、5xx 服务器错误（重点）

|状态码|名称|含义|典型场景|
|---|---|---|---|
|**500**|Internal Server Error|服务器内部错误|代码抛异常、空指针|
|**502**|Bad Gateway|网关错误|Nginx 转发到后端失败|
|**503**|Service Unavailable|服务不可用|服务过载、停机维护|
|**504**|Gateway Timeout|网关超时|后端处理超时，网关等待超时|

---

## 七、开发中最常遇到的

|状态码|一句话记忆|
|---|---|
|200|一切正常|
|201|新增成功|
|204|删除成功，无返回|
|302|临时跳转（登录跳转）|
|304|走缓存，资源没变|
|400|参数传错了|
|401|没登录|
|403|登录了但没权限|
|404|找不到地址|
|405|请求方法不对|
|500|服务器代码报错了|
|502|网关连不上后端|
|504|后端处理超时了|