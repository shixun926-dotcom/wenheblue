## 目录

- [[#一、背景：三层架构 + MVC]]
- [[#二、问题：Web 层如何在 Servlet 中获取 Spring 容器]]
- [[#三、整合思路]]
- [[#四、模拟 ContextLoaderListener 实现]]
    - [[#1. 自定义监听器（核心）]]
    - [[#2. 工具类：统一获取容器（模拟 `WebApplicationContextUtils`）|2. 工具类：统一获取容器（模拟 WebApplicationContextUtils）]]
    - [[#3. 配置 web.xml]]
    - [[#4. 在 Servlet 中使用]]
    - [[#5. 完整流程示意]]
- [[#五、Spring 官方的实现：ContextLoaderListener]]
    - [[#官方配置]]
    - [[#获取容器]]
    - [[#自定义实现 vs 官方实现]]
    - [[#ContextLoaderListener 原理简述]]
- [[#六、核心要点总结]]

---

## 一、背景：三层架构 + MVC

Java 后端开发通常遵循 **三层架构 + MVC**，各层职责如下：

| 层次 | 职责 | 典型技术 |
|---|---|---|
| Web 层（表现层） | 接收请求、返回响应 | Servlet / SpringMVC |
| Service 层（业务层） | 业务逻辑、事务控制 | Spring Bean |
| Dao 层（持久层） | 数据访问 | MyBatis Mapper / JdbcTemplate |

**依赖关系**：`Web 层 → Service 层 → Dao 层`（上层依赖下层）。

而 Spring 最核心的就是 **Spring 容器（IoC 容器）**，各层的对象及其依赖都由容器统一管理、注入：

```text
Web 层（Servlet）  ── 注入 ──▶  Service 层  ── 注入 ──▶  Dao / Mapper
                       ▲
                       └───── Spring 容器统一管理 ─────┘
```

## 二、问题：Web 层如何在 Servlet 中获取 Spring 容器

- Web 层若使用 **Servlet 技术**充当，则 Servlet 由 **Tomcat 容器**创建，**不是 Spring 管理的对象**；
- 因此 Servlet 中的 `Service` **无法通过 `@Autowired` 自动注入**（它不归 Spring 管）；
- 必须在 Servlet 中**手动获取 Spring 容器**，再从容器里取出 Service。

**朴素做法（有问题）**：在每个 Servlet 中直接 `new ClassPathXmlApplicationContext(...)`。

**存在问题**

| 问题 | 说明 |
|---|---|
| 容器被重复创建 | 每个 Servlet 各创建一次，资源浪费、单例失效 |
| 代码重复 | 创建容器的代码到处复制 |
| 无法共享 | 各 Servlet 拿到的是不同容器，Bean 不统一 |

> 需要一种 **"只创建一次、全局共享"** 的方案。

## 三、整合思路

核心：利用 Web 环境的钩子 —— **`ServletContextListener`**。

```text
① 应用启动时（contextInitialized）
       │  创建唯一的 Spring 容器
       ▼
② 存入 ServletContext（应用域，全局唯一）
       │
       ▼
③ Servlet.init() 时，从 ServletContext 取出容器
       │  getBean(Service)
       ▼
④ doGet() 调用 Service → Service 调用 Dao
```

**关键点**

- 容器**只创建一次** → 用 `ServletContextListener` 的 `contextInitialized`；
- 容器**全局共享** → 存入 `ServletContext` 应用域（`setAttribute`）；
- Servlet 获取容器 → 从应用域 `getAttribute` 取出。

## 四、模拟 ContextLoaderListener 实现

### 1. 自定义监听器（核心）

```java
public class SpringContextLoaderListener implements ServletContextListener {

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        // ① 应用启动时创建 Spring 容器（只创建一次）
        ApplicationContext ctx =
            new ClassPathXmlApplicationContext("applicationContext.xml");

        // ② 存入 ServletContext 应用域，实现全局共享
        sce.getServletContext().setAttribute("springContext", ctx);
    }

    @Override
    public void contextDestroyed(ServletContextEvent sce) {
        // ③ 应用销毁时关闭容器，释放资源（可选）
        Object obj = sce.getServletContext().getAttribute("springContext");
        if (obj instanceof ConfigurableApplicationContext) {
            ((ConfigurableApplicationContext) obj).close();
        }
    }
}
```

### 2. 工具类：统一获取容器（模拟 `WebApplicationContextUtils`）

```java
public class WebApplicationContextUtils {

    public static ApplicationContext getWebApplicationContext(ServletContext sc) {
        return (ApplicationContext) sc.getAttribute("springContext");
    }
}
```

### 3. 配置 web.xml

```xml
<listener>
    <listener-class>com.example.listener.SpringContextLoaderListener</listener-class>
</listener>
```

### 4. 在 Servlet 中使用

```java
@WebServlet("/user")
public class UserServlet extends HttpServlet {

    private UserService userService;

    @Override
    public void init() throws ServletException {
        // 从应用域中获取 Spring 容器
        ApplicationContext ctx =
            WebApplicationContextUtils.getWebApplicationContext(getServletContext());
        // 从容器中取出 Service
        userService = ctx.getBean(UserService.class);
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        userService.save();          // Service 内部已注入 Dao
        resp.getWriter().write("ok");
    }
}
```

### 5. 完整流程示意

```text
Tomcat 启动
   │
   ▼
ServletContextListener.contextInitialized()
   │  创建 ApplicationContext（唯一）
   │  存入 ServletContext.setAttribute("springContext", ctx)
   ▼
Servlet.init()
   │  从 ServletContext 取出 ctx
   │  ctx.getBean(UserService.class)
   ▼
Servlet.doGet() → Service → Dao（依赖在容器中自动注入）
```

## 五、Spring 官方的实现：ContextLoaderListener

我们模拟的思路，正是 Spring 官方 **`ContextLoaderListener`** 的实现原理。

### 官方配置

```xml
<!-- 指定 Spring 配置文件位置 -->
<context-param>
    <param-name>contextConfigLocation</param-name>
    <param-value>classpath:applicationContext.xml</param-value>
</context-param>

<!-- 应用启动时创建 Spring 根容器 -->
<listener>
    <listener-class>
        org.springframework.web.context.ContextLoaderListener
    </listener-class>
</listener>
```

### 获取容器

```java
WebApplicationContext ctx =
    WebApplicationContextUtils.getWebApplicationContext(getServletContext());
UserService userService = ctx.getBean(UserService.class);
```

### 自定义实现 vs 官方实现

| 维度 | 自定义模拟 | Spring 官方 `ContextLoaderListener` |
|---|---|---|
| 监听器类 | `SpringContextLoaderListener` | `ContextLoaderListener` |
| 创建容器 | `new ClassPathXmlApplicationContext` | 内部委托 `ContextLoader` |
| 容器类型 | `ApplicationContext` | `WebApplicationContext`（子接口） |
| 存储位置 | 自定义 key `"springContext"` | `WebApplicationContext.ROOT_WEB_APPLICATION_CONTEXT_ATTRIBUTE` |
| 获取工具 | 自定义 `WebApplicationContextUtils` | `WebApplicationContextUtils` |
| 配置文件 | 硬编码 / 自己读取 | 从 `context-param` 的 `contextConfigLocation` 读取 |

### ContextLoaderListener 原理简述

```text
ContextLoaderListener 实现 ServletContextListener
   │
   ├─ contextInitialized(sce)
   │      └─ 委托 ContextLoader.initWebApplicationContext(servletContext)
   │             ① 读取 contextConfigLocation 配置
   │             ② 创建 WebApplicationContext（XmlWebApplicationContext）
   │             ③ 存入 ServletContext（固定 key）
   │
   └─ contextDestroyed(sce)
          └─ ContextLoader.closeWebApplicationContext(servletContext)
                 └─ 关闭并移除容器
```

> 固定 key：`WebApplicationContext.ROOT_WEB_APPLICATION_CONTEXT_ATTRIBUTE`，因此任何组件都能通过 `WebApplicationContextUtils` 拿到同一个根容器。

## 六、核心要点总结

- Web 层的 **Servlet 不由 Spring 管理**，因此不能直接 `@Autowired`，需**手动获取容器**；
- 用 **`ServletContextListener`** 保证 Spring 容器**只创建一次**；
- 通过 **`ServletContext` 应用域**实现容器的**全局共享**；
- Spring 官方的 **`ContextLoaderListener` + `WebApplicationContextUtils`**，正是这套"监听器创建容器 + 工具类获取容器"思路的封装版本；
- 依赖注入链：`Servlet（getBean）→ Service（注入）→ Dao（注入）`，后两层由容器完成自动装配。

---
