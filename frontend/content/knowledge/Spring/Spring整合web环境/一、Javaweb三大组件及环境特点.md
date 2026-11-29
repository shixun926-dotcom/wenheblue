## 目录

- [[#一、三大组件总览]]
- [[#二、Servlet]]
    - [[#概念]]
    - [[#核心方法与生命周期]]
    - [[#特点]]
    - [[#配置方式]]
- [[#三、Filter]]
    - [[#示例]]
    - [[#典型应用场景]]
- [[#四、Listener]]
    - [[#八大监听器]]
    - [[#示例：ServletContextListener]]
- [[#五、三大组件对比]]
- [[#六、Web 环境特点]]
- [[#七、Spring 整合 Web 环境的核心问题]]
    - [[#问题背景]]
    - [[#解决思路]]
    - [[#手动整合示例]]
    - [[#Spring 官方方式（`ContextLoaderListener`）|Spring 官方方式（ContextLoaderListener）]]
    - [[#三大组件在 Spring 整合中的角色]]

---

## 一、三大组件总览

| 组件 | 全称 | 核心作用 | 触发时机 | 生命周期管理 |
|---|---|---|---|---|
| Servlet | Server Applet | 处理请求、生成响应 | 按 URL 匹配请求 | 容器创建，单实例 |
| Filter | 过滤器 | 请求 / 响应**拦截增强** | 按 URL（或 Servlet 名）匹配 | 容器创建，单实例 |
| Listener | 监听器 | **监听事件**、做初始化 / 清理 | 事件驱动 | 容器创建，单实例 |

> 三者都由 **Web 容器（如 Tomcat）** 创建和管理，而非程序员 `new` 出来，这是 Web 环境最本质的特点。

## 二、Servlet

### 概念

- Servlet 是运行在**服务器端**的 Java 程序，用来接收客户端请求、处理业务逻辑、返回响应。
- 基于 HTTP 协议，是 JavaWeb 的**核心组件**，也是 SpringMVC 的底层基础。

### 核心方法与生命周期

| 方法 | 时机 | 执行次数 |
|---|---|---|
| `init(ServletConfig)` | 第一次被访问（或容器启动）时初始化 | 1 次 |
| `service(req, resp)` | 每次请求 | N 次 |
| `destroy()` | 容器关闭 / 卸载时销毁 | 1 次 |

### 特点

- **单实例多线程**：容器只创建一个 Servlet 实例，多个请求由不同线程共享该实例；
- **线程不安全**：不要随意定义可写成员变量，否则可能引发并发问题。

### 配置方式

```java
@WebServlet("/user")
public class UserServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        resp.getWriter().write("hello servlet");
    }
}
```

```xml
<servlet>
    <servlet-name>userServlet</servlet-name>
    <servlet-class>com.example.UserServlet</servlet-class>
</servlet>
<servlet-mapping>
    <servlet-name>userServlet</servlet-name>
    <url-pattern>/user</url-pattern>
</servlet-mapping>
```

## 三、Filter

### 概念

- Filter 过滤器，在请求**到达 Servlet 之前**、响应**返回客户端之前**进行拦截处理；
- 基于**责任链模式**：多个 Filter 依次组成过滤器链，通过 `chain.doFilter()` 放行。

### 核心方法与生命周期

| 方法 | 时机 | 执行次数 |
|---|---|---|
| `init(FilterConfig)` | 容器启动时 | 1 次 |
| `doFilter(req, resp, chain)` | 每次请求 | N 次 |
| `destroy()` | 容器关闭时 | 1 次 |

### 示例

```java
@WebFilter("/*")
public class EncodingFilter implements Filter {
    @Override
    public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain)
            throws IOException, ServletException {
        req.setCharacterEncoding("UTF-8");   // 请求前增强
        chain.doFilter(req, resp);           // 放行（执行下一个 Filter 或 Servlet）
    }
}
```

```xml
<filter>
    <filter-name>encodingFilter</filter-name>
    <filter-class>com.example.EncodingFilter</filter-class>
</filter>
<filter-mapping>
    <filter-name>encodingFilter</filter-name>
    <url-pattern>/*</url-pattern>
</filter-mapping>
```

### 典型应用场景

- 字符编码统一（`CharacterEncodingFilter`）
- 登录 / 权限校验
- 日志记录、耗时统计
- 敏感词过滤、跨域处理

## 四、Listener

### 概念

- Listener 监听器，用于监听 **ServletContext、HttpSession、ServletRequest** 三大域对象的**创建 / 销毁**及**属性变化**；
- **事件驱动**：事件源发生变化 → 容器回调监听器方法。

### 八大监听器

| 监听对象 | 监听接口 | 监听事件 |
|---|---|---|
| ServletContext | `ServletContextListener` | 应用**创建 / 销毁** |
| ServletContext | `ServletContextAttributeListener` | 应用域**属性变化** |
| HttpSession | `HttpSessionListener` | 会话**创建 / 销毁** |
| HttpSession | `HttpSessionAttributeListener` | 会话域**属性变化** |
| ServletRequest | `ServletRequestListener` | 请求**创建 / 销毁** |
| ServletRequest | `ServletRequestAttributeListener` | 请求域**属性变化** |
| HttpSession | `HttpSessionBindingListener` | 对象**绑定 / 解绑**到 session（对象自身实现） |
| HttpSession | `HttpSessionActivationListener` | session **钝化 / 活化** |

### 示例：ServletContextListener

```java
@WebListener
public class MyListener implements ServletContextListener {
    @Override
    public void contextInitialized(ServletContextEvent sce) {
        System.out.println("应用启动：适合创建 Spring 容器");
    }
    @Override
    public void contextDestroyed(ServletContextEvent sce) {
        System.out.println("应用销毁：适合释放资源");
    }
}
```

```xml
<listener>
    <listener-class>com.example.MyListener</listener-class>
</listener>
```

## 五、三大组件对比

| 维度 | Servlet | Filter | Listener |
|---|---|---|---|
| 作用 | 处理请求、返回响应 | 拦截请求 / 响应并增强 | 监听事件、初始化 / 清理 |
| 是否责任链 | 否 | **是** | 否 |
| 触发方式 | URL 匹配 | URL / Servlet 名匹配 | **事件触发** |
| 典型用途 | 业务接口 | 编码、鉴权、日志 | 应用启停、Session 管理 |
| 执行关系 | Filter → Servlet | 拦截 Servlet | 与应用生命周期挂钩 |

> **执行顺序记忆**：`Listener`（应用启动）→ `Filter` 链 → `Servlet`。

## 六、Web 环境特点

理解这些特点，才能明白为什么需要"Spring 整合 Web 环境"。

| 特点 | 说明 |
|---|---|
| 容器管理对象 | Servlet / Filter / Listener 由 **Tomcat 创建**，不能手动 `new` |
| 单实例多线程 | 组件只有一个实例，多请求多线程并发 |
| 生命周期由容器控制 | 只能在容器提供的**钩子（Listener）**中介入 |
| 作用域分层 | ServletContext（应用）/ HttpSession（会话）/ ServletRequest（请求） |
| 注重线程安全 | 共享实例，需避免可写成员变量 |

## 七、Spring 整合 Web 环境的核心问题

### 问题背景

- 普通 Java 程序：`new ClassPathXmlApplicationContext()` 手动创建容器；
- **Web 环境**：请求由容器管理，如果每个 Servlet 都 `new` 一次容器，会导致：
  - **容器被重复创建**，资源浪费、单例失效；
  - 各组件之间**无法共享同一个容器**。

### 解决思路

利用 Web 环境的钩子 —— **`ServletContextListener`**：

1. 应用启动时（`contextInitialized`）创建 **唯一** 的 Spring 容器；
2. 将容器存入 **`ServletContext`**（应用域），全局可访问；
3. 各组件通过 `servletContext.getAttribute()` 取出同一个容器。

### 手动整合示例

```java
public class SpringContextListener implements ServletContextListener {
    @Override
    public void contextInitialized(ServletContextEvent sce) {
        // 应用启动时创建容器，只创建一次
        ApplicationContext ctx =
            new ClassPathXmlApplicationContext("applicationContext.xml");
        // 存入应用域，供全局共享
        sce.getServletContext().setAttribute("springContext", ctx);
    }
}
```

### Spring 官方方式（`ContextLoaderListener`）

```xml
<!-- 参数：指定 Spring 配置文件位置 -->
<context-param>
    <param-name>contextConfigLocation</param-name>
    <param-value>classpath:applicationContext.xml</param-value>
</context-param>

<!-- 监听器：应用启动时创建 Spring 根容器 -->
<listener>
    <listener-class>
        org.springframework.web.context.ContextLoaderListener
    </listener-class>
</listener>
```

```java
// 在 Servlet / Filter 中获取容器
WebApplicationContext ctx =
    WebApplicationContextUtils.getWebApplicationContext(getServletContext());
UserService userService = ctx.getBean(UserService.class);
```

### 三大组件在 Spring 整合中的角色

| 组件 | 角色 |
|---|---|
| Listener | `ContextLoaderListener`：**创建并管理** Spring 根容器（核心） |
| Filter | `CharacterEncodingFilter`、`OpenSessionInViewFilter` 等，由 Spring 提供 |
| Servlet | `DispatcherServlet`：SpringMVC 的入口，获取并使用容器 |

---
