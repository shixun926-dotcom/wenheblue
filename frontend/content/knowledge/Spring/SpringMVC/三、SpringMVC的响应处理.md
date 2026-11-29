## 目录

- [[#一、传统同步业务数据响应]]
    - [[#1. 请求资源转发（forward）]]
    - [[#2. 请求资源重定向（redirect）]]
    - [[#转发 vs 重定向 对比]]
    - [[#3. 响应模型数据]]
    - [[#4. 直接回写数据给客户端]]
    - [[#5. 了解 ModelAndView]]
    - [[#6. @ResponseBody]]
- [[#二、前后端分离异步业务数据响应]]
    - [[#核心特点]]
    - [[#使用方式]]
    - [[#代码示例]]
    - [[#统一响应结果封装（推荐）]]
    - [[#常见问题与处理]]
- [[#综合对比：同步响应 vs 异步响应]]
- [[#速查表]]
- [[#面试速记]]

---

SpringMVC 的响应处理可分为两大类：

- **传统同步业务数据响应**：以页面跳转/模型渲染为主，服务于服务端渲染（JSP、Thymeleaf 等）。
- **前后端分离异步业务数据响应**：以数据回写为主，绝大多数格式为 **JSON**。

---

## 一、传统同步业务数据响应

### 1. 请求资源转发（forward）

- **特点**：服务器内部跳转，**一次请求**，浏览器地址栏不变，可以共享 request 域数据。
- **实现方式**：
  - 返回 `String` 时以 `forward:` 前缀（如 `forward:/pages/success.jsp`）。
  - 返回 `ModelAndView` 并设置视图。
  - 方法形参注入 `HttpServletRequest`，调用 `request.getRequestDispatcher(...).forward(...)`。

```java
@RequestMapping("/forward")
public String forward(HttpServletRequest request) {
    request.setAttribute("msg", "转发携带的数据");
    return "forward:/pages/success.jsp";   // 转发
}
```

> 注意：`forward:` 后面必须是**服务器内部路径**，不能被视图解析器再次拼接前缀/后缀。

### 2. 请求资源重定向（redirect）

- **特点**：**两次请求**，浏览器地址栏改变，不能直接共享 request 域数据（可借助 session 或 URL 参数）。
- **实现方式**：
  - 返回 `String` 时以 `redirect:` 前缀（如 `redirect:/user/list`）。
  - 方法形参注入 `HttpServletResponse`，调用 `response.sendRedirect(...)`。

```java
@RequestMapping("/redirect")
public String redirect() {
    return "redirect:/user/list";          // 重定向到另一个请求
}
```

### 转发 vs 重定向 对比

| 对比项 | 转发 forward | 重定向 redirect |
| --- | --- | --- |
| 请求次数 | 1 次 | 2 次 |
| 地址栏 | 不变 | 改变 |
| 服务器内/外 | 仅服务器内部 | 可跳转外部资源 |
| request 域共享 | 可以 | 不可以 |
| 效率 | 高 | 低 |
| 前缀 | `forward:` | `redirect:` |

### 3. 响应模型数据

- **含义**：将 Controller 处理后的数据放入 **Model**，再交给视图渲染。
- **常用方式**：
  - `ModelAndView`：既存数据又设视图。
  - `Model` / `ModelMap` / `Map`：只存数据，视图由返回的 `String` 决定。
  - `@ModelAttribute`：将数据存入模型，供视图使用。

```java
@RequestMapping("/model")
public String model(Model model) {
    model.addAttribute("user", new User("tom", 18));
    return "userDetail";           // 由视图解析器拼接为 /WEB-INF/pages/userDetail.jsp
}
```

> 视图解析器（InternalResourceViewResolver）会为返回的视图名拼接**前缀 + 后缀**：
> `return "userDetail"` → `/WEB-INF/pages/userDetail.jsp`

### 4. 直接回写数据给客户端

- **不经过视图解析器**，直接把数据写回响应体。
- 方式：
  1. 方法形参注入 `HttpServletResponse`，用 `response.getWriter().write(...)`。
  2. 使用 `@ResponseBody` 注解直接返回数据（推荐）。
  3. 返回 `ResponseEntity`，可同时控制状态码、响应头和响应体。

```java
// 方式一：原生 response
@RequestMapping("/write1")
public void write1(HttpServletResponse response) throws IOException {
    response.getWriter().write("hello");
}

// 方式三：ResponseEntity
@RequestMapping("/write3")
public ResponseEntity<String> write3() {
    return ResponseEntity.status(200).header("X-Custom", "v").body("ok");
}
```

### 5. 了解 ModelAndView

- `ModelAndView` 是 **Model（数据）** 与 **View（视图）** 的合体对象。
- 既可以通过 `addObject()` 存放模型数据，也可以通过 `setViewName()` / `setView()` 设置视图。
- 返回后由 `DispatcherServlet` 交给视图解析器处理。

```java
@RequestMapping("/mv")
public ModelAndView modelAndView() {
    ModelAndView mv = new ModelAndView();
    mv.addObject("user", new User("tom", 18));  // 模型数据
    mv.setViewName("userDetail");               // 视图名
    return mv;
}
```

| 类型 | 存数据 | 设视图 | 说明 |
| --- | --- | --- | --- |
| `ModelAndView` | ✅ | ✅ | 数据 + 视图二合一 |
| `Model` / `ModelMap` | ✅ | ❌ | 视图由返回 String 决定 |
| `String`（视图名） | ❌ | ✅ | 仅指定视图 |
| `String` + `@ResponseBody` | ❌ | ❌ | 直接回写数据 |

### 6. @ResponseBody

- **作用**：将方法返回值作为**响应体**直接写回客户端，跳过视图解析。
- **位置**：方法上或类上（类上则所有方法生效）。
- **转换**：配合 `HttpMessageConverter`（Jackson）自动将对象转为 JSON/XML。
- **简化**：`@RestController` = `@Controller` + `@ResponseBody`。

```java
@Controller
public class UserController {

    @GetMapping("/user")
    @ResponseBody
    public User getUser() {          // 自动转为 JSON 回写
        return new User("tom", 18);
    }
}
```

> 注意：`@ResponseBody` 与返回视图名**互斥**。一旦加上该注解，返回的字符串会被直接写出，而不是当作视图名。

---

## 二、前后端分离异步业务数据响应

### 核心特点
- 前端通过 **Ajax / fetch / axios** 发起请求，后端**只返回数据**，不负责页面渲染。
- 异步回写的格式**绝大多数是 JSON**（也支持 XML、纯文本等）。

### 使用方式
- 使用 `@ResponseBody`（或 `@RestController`）返回对象。
- 依赖 `<mvc:annotation-driven>` 注册的 `HttpMessageConverter`（Jackson）完成对象 → JSON 的转换。
- 需引入 Jackson 依赖：

```xml
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
    <version>2.x</version>
</dependency>
```

### 代码示例

```java
@RestController
@RequestMapping("/api/users")
public class UserApiController {

    @GetMapping("/{id}")
    public User getById(@PathVariable Long id) {
        return userService.getById(id);        // 自动转 JSON
    }

    @PostMapping
    public Result save(@RequestBody User user) {
        userService.save(user);
        return Result.success();               // 统一响应封装
    }
}
```

### 统一响应结果封装（推荐）

```java
public class Result<T> {
    private Integer code;
    private String msg;
    private T data;

    public static <T> Result<T> success() {
        return new Result<>(200, "成功", null);
    }
    public static <T> Result<T> success(T data) {
        return new Result<>(200, "成功", data);
    }
    public static <T> Result<T> error(String msg) {
        return new Result<>(500, msg, null);
    }
}
```

```json
{
  "code": 200,
  "msg": "成功",
  "data": { "id": 1, "name": "tom" }
}
```

### 常见问题与处理

| 问题 | 原因 | 解决 |
| --- | --- | --- |
| 返回中文乱码 | 默认字符集非 UTF-8 | `produces = "application/json;charset=UTF-8"` 或配置 `StringHttpMessageConverter` |
| 返回时间戳而非日期 | Jackson 默认序列化为时间戳 | 配置 `spring.jackson.date-format` 或 `@JsonFormat` |
| 字段名不符合前端要求 | 属性名不一致 | `@JsonProperty` / `@JsonIgnore` |
| 前后端跨域 403 | 同源策略 | `@CrossOrigin` 或配置 `CorsFilter` |

```java
@JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "GMT+8")
private Date createTime;
```

---

## 综合对比：同步响应 vs 异步响应

| 对比项 | 传统同步响应 | 前后端分离异步响应 |
| --- | --- | --- |
| 返回内容 | 视图名 / 页面 | JSON 数据 |
| 核心注解 | `@Controller` | `@RestController` / `@ResponseBody` |
| 是否渲染页面 | 是（服务端渲染） | 否（前端渲染） |
| 数据格式 | Model + 视图 | JSON |
| 典型场景 | JSP / Thymeleaf 项目 | Vue / React 前后端分离 |

---

## 速查表

| 功能 | 实现方式 |
| --- | --- |
| 转发 | `return "forward:/xxx"` |
| 重定向 | `return "redirect:/xxx"` |
| 模型数据 | `Model` / `ModelMap` / `Map` / `ModelAndView` |
| 数据 + 视图 | `ModelAndView` |
| 直接回写 | `@ResponseBody` / `ResponseEntity` / 原生 `response` |
| JSON 异步响应 | `@ResponseBody` / `@RestController` + Jackson |
| 统一响应 | 自定义 `Result<T>` 封装 |

---

## 面试速记

- **转发 vs 重定向**：转发 1 次请求、地址栏不变、可共享 request 域；重定向 2 次请求、地址栏改变、不可共享 request 域。
- **`@ResponseBody` 的本质**：将返回值作为响应体，由 `HttpMessageConverter` 转换为 JSON 等格式，**跳过视图解析器**。
- **`@RestController`** = `@Controller` + `@ResponseBody`，是前后端分离项目的标配。
- **异步响应为什么用 JSON**：结构清晰、跨语言、前端（JS）解析方便、体积小。
- **ModelAndView** 是唯一同时携带"数据 + 视图"的返回类型。