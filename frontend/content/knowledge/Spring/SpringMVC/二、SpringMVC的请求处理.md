## 目录

- [[#1. 请求映射路径的配置]]
    - [[#相关注解]]
    - [[#作用]]
    - [[#使用位置]]
    - [[#常用属性]]
- [[#2. 请求数据的接收]]
    - [[#2.1 GET 请求]]
    - [[#2.2 POST 请求]]
    - [[#2.3 键值对形式参数]]
    - [[#@RequestParam 属性]]
    - [[#2.4 封装 JavaBean 数据]]
- [[#3. @RequestBody 接收 JSON 格式数据]]
- [[#4. 接收 RESTful 风格数据]]
    - [[#REST 特点]]
    - [[#路径变量接收]]
- [[#5. 接收文件上传数据]]
    - [[#表单要求]]
    - [[#代码实现]]
    - [[#MultipartFile 常用方法]]
- [[#6. 直接获得 Header 头信息和 Cookie 信息]]
- [[#7. 直接获得 Request 和 Session 域中的数据]]
- [[#8. JavaWeb 常用对象获取]]
- [[#9. 请求静态资源]]
    - [[#问题来源]]
    - [[#三种解决方式]]
- [[#10. 注解驱动 `<mvc:annotation-driven>`|10. 注解驱动 <mvc:annotation-driven>]]
    - [[#主要功能]]
    - [[#与 Java 配置的对应]]
- [[#速查表]]
- [[#面试速记]]

---

## 1. 请求映射路径的配置

### 相关注解
- `@RequestMapping`：最通用的请求映射注解，可作用于**类**和**方法**上。
- `@GetMapping` / `@PostMapping` / `@PutMapping` / `@DeleteMapping` / `@PatchMapping`：基于 `@RequestMapping` 的派生注解，限定了请求方式（RESTful 场景常用）。

### 作用
- 将 HTTP 请求的 **URL** 映射到对应的 **Controller 方法**上。
- 类上的 `@RequestMapping` 用于提取公共路径（模块前缀），方法上的用于定位具体业务。

### 使用位置
- **类上**：定义该 Controller 下所有方法的公共请求前缀。
- **方法上**：定义具体某个请求的路径与请求方式。

```java
@RestController
@RequestMapping("/users")        // 类上：公共前缀
public class UserController {

    @GetMapping("/{id}")         // 方法上：GET /users/{id}
    public User getById(@PathVariable Long id) { ... }

    @PostMapping                 // 方法上：POST /users
    public void save(@RequestBody User user) { ... }
}
```

### 常用属性
| 属性 | 说明 |
| --- | --- |
| `value` / `path` | 请求路径，可省略 |
| `method` | 请求方式（`RequestMethod.GET` 等） |
| `params` | 限定请求参数必须满足的条件 |
| `headers` | 限定请求头必须满足的条件 |
| `consumes` | 限定请求的 `Content-Type` |
| `produces` | 限定响应的 `Content-Type` |

> **路径风格**：推荐使用 RESTful 风格（名词 + 层级），如 `/users/1/orders`。

---

## 2. 请求数据的接收

### 2.1 GET 请求
- 参数以 **query string** 形式跟在 URL 后面，如 `?name=tom&age=18`。
- 参数通过基本类型/包装类型直接接收（保证参数名与形参名一致）。

```java
@GetMapping("/find")
public String find(String name, Integer age) { ... }
```

### 2.2 POST 请求
- 参数放在**请求体**中，常见形式：`application/x-www-form-urlencoded`（键值对）、`multipart/form-data`（文件）、`application/json`（JSON）。

### 2.3 键值对形式参数
- 当**参数名与形参名一致**时，SpringMVC 自动完成封装。
- 当**不一致**时，使用 `@RequestParam` 显式绑定。

### @RequestParam 属性
| 属性 | 说明 |
| --- | --- |
| `value` / `name` | 请求参数名，与形参不一致时使用 |
| `required` | 是否必传，默认 `true` |
| `defaultValue` | 参数默认值，设置后 `required` 自动失效 |

```java
@GetMapping("/find")
public String find(
        @RequestParam("username") String name,
        @RequestParam(value = "age", required = false, defaultValue = "18") Integer age) {
    return name + ":" + age;
}
```

### 2.4 封装 JavaBean 数据
- **键值对**：参数名与 JavaBean 的**属性名一致**即可自动封装（含级联属性）。
- **JSON**：需使用 `@RequestBody`，由 `HttpMessageConverter`（如 Jackson）完成反序列化。

```java
// 键值对自动封装：?name=tom&age=18&addr.city=bj
@PostMapping("/save")
public String save(User user) { ... }
```

---

## 3. @RequestBody 接收 JSON 格式数据

- 作用：将**请求体**中的 JSON 字符串反序列化为 Java 对象。
- 位置：方法形参前。
- 要求：导入 Jackson 依赖，并开启 `<mvc:annotation-driven>`（或 `@EnableWebMvc`）。

```java
@PostMapping("/save")
public String save(@RequestBody User user) {
    return user.toString();
}
```

> 对比：`@RequestParam` 取键值对；`@RequestBody` 取整个请求体（JSON/XML）。
> 响应 JSON 时使用 `@ResponseBody`（`@RestController` 已包含）。

---

## 4. 接收 RESTful 风格数据

### REST 特点
- 用 **URI** 表示某个模块资源：`/users/1`。
- 用**请求方式**表示模块的具体业务动作：
  - `GET` 查询
  - `POST` 新增
  - `PUT` 修改
  - `DELETE` 删除
- 用 **HTTP 响应状态码**表示结果。
- 国内常用响应包括三部分：**状态码、状态信息、响应数据**。

### 路径变量接收
- 使用 `@PathVariable` 绑定 URI 中的占位符。

```java
@GetMapping("/{id}")
public User getById(@PathVariable("id") Long id) { ... }

@DeleteMapping("/{id}")
public void delete(@PathVariable Long id) { ... }
```

> 注意：`@PathVariable` 接收的是 **URL 路径**中的变量，`@RequestParam` 接收的是 **query string** 中的键值对。

---

## 5. 接收文件上传数据

### 表单要求
上传表单必须满足以下条件：
1. 请求方式必须为 `POST`。
2. `enctype` 必须设置为 `multipart/form-data`。
3. 提供 `<input type="file" name="...">` 上传项。

```html
<form action="/upload" method="post" enctype="multipart/form-data">
    <input type="file" name="file">
    <input type="submit" value="上传">
</form>
```

### 代码实现
- 需配置 `MultipartResolver`（Spring Boot 自动配置，SpringMVC 需手动配置 `CommonsMultipartResolver`）。
- 使用 `MultipartFile` 接收文件。

```java
@PostMapping("/upload")
public String upload(MultipartFile file) throws IOException {
    if (!file.isEmpty()) {
        String originalFilename = file.getOriginalFilename();
        // 保存到本地
        file.transferTo(new File("D:/upload/" + originalFilename));
        return "success";
    }
    return "fail";
}
```

### MultipartFile 常用方法
| 方法 | 说明 |
| --- | --- |
| `getOriginalFilename()` | 获取原始文件名 |
| `getName()` | 获取表单字段名 |
| `getSize()` | 文件大小（字节） |
| `getBytes()` | 转为字节数组 |
| `transferTo(File)` | 保存到目标文件 |
| `isEmpty()` | 是否为空 |

> SpringMVC 配置文件上传还需在配置类中声明 `MultipartResolver`，并设置 `maxUploadSize` 等。

---

## 6. 直接获得 Header 头信息和 Cookie 信息

```java
@GetMapping("/header")
public String getHeader(
        @RequestHeader("User-Agent") String userAgent,
        @CookieValue("JSESSIONID") String sessionId) {
    return userAgent + " / " + sessionId;
}
```

| 注解 | 作用 |
| --- | --- |
| `@RequestHeader` | 获取请求头，属性同 `@RequestParam`（`value`/`required`/`defaultValue`） |
| `@CookieValue` | 获取 Cookie 值 |

---

## 7. 直接获得 Request 和 Session 域中的数据

- **获取域对象本身**：直接在方法形参中声明 `HttpServletRequest` / `HttpSession`。
- **获取域中的数据**：使用 `@RequestAttribute`（request 域）、`@SessionAttribute`（session 域）。

```java
@GetMapping("/attr")
public String attr(
        @RequestAttribute("reqKey") String reqVal,
        @SessionAttribute("sesKey") String sesVal,
        HttpServletRequest request,
        HttpSession session) {
    // 域对象本身也可直接操作
    request.setAttribute("k", "v");
    session.setAttribute("k", "v");
    return reqVal + sesVal;
}
```

| 注解 | 作用 |
| --- | --- |
| `HttpServletRequest` | 获取 request 对象（也可取参数、头、域） |
| `HttpSession` | 获取 session 对象 |
| `@RequestAttribute` | 获取 request 域中的属性值 |
| `@SessionAttribute` | 获取 session 域中的属性值 |

> 注意：`@RequestAttribute` / `@SessionAttribute` 是**取值**注解；`HttpServletRequest` / `HttpSession` 是**取对象**。

---

## 8. JavaWeb 常用对象获取

SpringMVC 允许直接在 Controller 方法形参中注入以下常用对象，无需手动创建：

| 类型 | 说明 |
| --- | --- |
| `HttpServletRequest` | 请求对象 |
| `HttpServletResponse` | 响应对象 |
| `HttpSession` | 会话对象 |
| `WebRequest` | Spring 封装的原生 Web 请求接口 |
| `InputStream` / `Reader` | 请求体输入流 |
| `OutputStream` / `Writer` | 响应输出流 |
| `Principal` | 用户身份信息 |

```java
@GetMapping("/native")
public void nativeObj(HttpServletRequest req, HttpServletResponse resp, HttpSession session)
        throws IOException {
    resp.getWriter().write("ok");
}
```

---

## 9. 请求静态资源

### 问题来源
DispatcherServlet 默认拦截 `/`（或 `*.do` 之外的任意路径），导致**静态资源（css/js/图片）请求被当作 Controller 处理**，从而 404。

### 三种解决方式

**方式一：`<mvc:default-servlet-handler>`**
- 将静态资源请求交给容器（Tomcat）的默认 Servlet 处理。
- 需配合 `<mvc:annotation-driven>` 使用，否则注解映射失效。

```xml
<mvc:default-servlet-handler/>
<mvc:annotation-driven/>
```

**方式二：`<mvc:resources>` 映射**
- 显式将某个 URL 模式映射到静态资源目录，最灵活。

```xml
<mvc:resources mapping="/css/**" location="/css/"/>
<mvc:resources mapping="/js/**"  location="/js/"/>
<mvc:resources mapping="/images/**" location="/images/"/>
```

**方式三：修改 DispatcherServlet 的拦截路径**
- 将 `url-pattern` 由 `/` 改为 `*.do` 之类的后缀，避免拦截静态资源（不推荐，破坏 RESTful 风格）。

```xml
<servlet-mapping>
    <servlet-name>dispatcherServlet</servlet-name>
    <url-pattern>/</url-pattern>  <!-- 改为 *.do 可避开静态资源 -->
</servlet-mapping>
```

| 方式 | 优点 | 缺点 |
| --- | --- | --- |
| `default-servlet-handler` | 配置简单，一次搞定 | 依赖容器默认 Servlet |
| `mvc:resources` | 灵活可控，可设缓存 | 需逐条配置 |
| 修改 `url-pattern` | 简单 | 破坏 RESTful 风格 |

---

## 10. 注解驱动 `<mvc:annotation-driven>`

### 作用
启用 SpringMVC 的注解驱动支持，是使用**注解开发**的核心开关。

### 主要功能
1. 注册 `RequestMappingHandlerMapping` 与 `RequestMappingHandlerAdapter`，使 `@RequestMapping` 等注解生效。
2. 装配默认的 `HttpMessageConverter`（如 Jackson），支持 `@RequestBody` / `@ResponseBody` 的 JSON 转换。
3. 支持数据校验（`@Valid`、`@Validated`）。
4. 支持类型转换、格式化（`@DateTimeFormat`、`@NumberFormat`）。
5. 支持 `@PathVariable`、`@RequestParam` 等参数的自动绑定。

```xml
<mvc:annotation-driven/>
```

> **重要**：一旦配置了 `<mvc:default-servlet-handler>` 或 `<mvc:resources>`，**必须同时配置** `<mvc:annotation-driven>`，否则 Controller 上的注解映射会失效。

### 与 Java 配置的对应
```java
@Configuration
@EnableWebMvc   // 等价于 <mvc:annotation-driven>
public class WebConfig implements WebMvcConfigurer { ... }
```

---

## 速查表

| 功能 | 注解 / 方式 |
| --- | --- |
| URL 映射 | `@RequestMapping`、`@GetMapping` 等 |
| 键值对参数 | `@RequestParam` |
| 路径变量（REST） | `@PathVariable` |
| JSON 请求体 | `@RequestBody` |
| JSON 响应体 | `@ResponseBody` / `@RestController` |
| 文件上传 | `MultipartFile` + `multipart/form-data` |
| 请求头 | `@RequestHeader` |
| Cookie | `@CookieValue` |
| request 域取值 | `@RequestAttribute` |
| session 域取值 | `@SessionAttribute` |
| 原生对象 | `HttpServletRequest` / `HttpServletResponse` / `HttpSession` |
| 静态资源 | `<mvc:default-servlet-handler>` / `<mvc:resources>` |
| 注解驱动 | `<mvc:annotation-driven>` |

---

## 面试速记

- **`@RequestParam` vs `@PathVariable`**：前者取 query string，后者取 URL 路径占位符。
- **`@RequestBody` vs `@RequestParam`**：前者取整个请求体（JSON），后者取键值对参数。
- **静态资源 404 根因**：DispatcherServlet 拦截了 `/`，需用 `default-servlet-handler` 或 `resources` 放行。
- **`<mvc:annotation-driven>` 必配**：与静态资源放行标签、`<mvc:resources>` 搭配使用，否则注解映射失效。

