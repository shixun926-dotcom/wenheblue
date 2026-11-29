## 目录

- [[#一、spring-web 概述]]
- [[#二、spring-web 与 spring-webmvc]]
- [[#三、核心类总览]]
- [[#四、WebApplicationContext]]
- [[#五、WebApplicationContextUtils]]
- [[#六、ContextLoaderListener 与 ContextLoader]]
- [[#七、WebApplicationInitializer（编程式替代 web.xml）]]
- [[#八、父子容器关系（重点）]]
- [[#九、spring-web 提供的其他常用组件]]
- [[#十、核心要点总结]]

---

## 一、spring-web 概述

**spring-web** 是 Spring Framework 的一个**模块（jar 包）**，提供 Spring 与 **Web 环境集成的基础支持**，是 **spring-webmvc** 的底层基础。

- Maven 坐标：`org.springframework:spring-web`
- 定位：**Web 整合的基础设施层**，本身不是 MVC 框架，但 MVC 框架依赖它。

```xml
<dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-web</artifactId>
    <version>5.3.39</version>
</dependency>
```

**spring-web 主要提供的能力**

| 能力 | 说明 |
|---|---|
| Web 容器集成 | `WebApplicationContext`、`ContextLoaderListener` 等，把 IoC 容器接入 Servlet 环境 |
| ServletContext 感知 | `ServletContextAware`、`ServletConfigAware` |
| 获取容器工具 | `WebApplicationContextUtils` |
| 编程式初始化 | `WebApplicationInitializer`，替代 `web.xml` |
| 通用过滤器 | `CharacterEncodingFilter`、`OncePerRequestFilter`、`CorsFilter` 等 |
| 文件上传解析 | `MultipartResolver` |
| HTTP 客户端 | `RestTemplate` |
| 消息转换 | `HttpMessageConverter` 相关 |

## 二、spring-web 与 spring-webmvc

| 模块 | 作用 | 是否含 MVC |
|---|---|---|
| **spring-web** | Web 集成基础：容器接入、ServletContext 访问、过滤器、RestTemplate 等 | 否 |
| **spring-webmvc** | 在 spring-web 之上实现 SpringMVC（`DispatcherServlet`、`@Controller`、`@RequestMapping`） | 是 |

> 关系：`spring-webmvc` **依赖** `spring-web`。本笔记聚焦 `spring-web` 本身。

## 三、核心类总览

| 类 / 接口 | 所在包 | 作用 |
|---|---|---|
| `WebApplicationContext` | `org.springframework.web.context` | Web 环境的 `ApplicationContext` 接口 |
| `ConfigurableWebApplicationContext` | `org.springframework.web.context` | 可配置的 Web 容器接口 |
| `XmlWebApplicationContext` | `org.springframework.web.context.support` | 基于 XML 的 Web 容器实现 |
| `AnnotationConfigWebApplicationContext` | `org.springframework.web.context.support` | 基于注解的 Web 容器实现 |
| `WebApplicationContextUtils` | `org.springframework.web.context.support` | 从 ServletContext 获取容器的**工具类** |
| `ContextLoaderListener` | `org.springframework.web.context` | 监听器，创建并管理**根容器** |
| `ContextLoader` | `org.springframework.web.context` | 真正执行创建容器逻辑的核心类 |
| `ServletContextAware` | `org.springframework.web.context` | 让 Bean 能感知 `ServletContext` |
| `WebApplicationInitializer` | `org.springframework.web` | 编程式初始化 Web 应用（替代 web.xml） |
| `RestTemplate` | `org.springframework.web.client` | 同步 HTTP 客户端 |

## 四、WebApplicationContext

`WebApplicationContext` 是 `ApplicationContext` 的**子接口**，专用于 Web 环境，额外增加了访问 `ServletContext` 的能力。

```java
public interface WebApplicationContext extends ApplicationContext {

    // 存放在 ServletContext 中的固定 key
    String ROOT_WEB_APPLICATION_CONTEXT_ATTRIBUTE =
            WebApplicationContext.class.getName() + ".ROOT";

    ServletContext getServletContext();
}
```

**关键点**

- 根容器以固定 key（`...WebApplicationContext.ROOT`）存入 `ServletContext`，实现全局共享；
- 常用实现类：
  - `XmlWebApplicationContext`：读取 XML 配置的 Web 容器；
  - `AnnotationConfigWebApplicationContext`：基于 `@Configuration` 注解的 Web 容器。

**两个实现类对比**

| 实现类 | 配置方式 | 使用场景 |
|---|---|---|
| `XmlWebApplicationContext` | 读取 XML 配置文件 | 传统 SSM（web.xml + XML） |
| `AnnotationConfigWebApplicationContext` | 注册 `@Configuration` 类 | SpringBoot / 注解驱动 |

## 五、WebApplicationContextUtils

工具类，负责**从 `ServletContext` 中取出根容器**。

```java
WebApplicationContext ctx =
    WebApplicationContextUtils.getWebApplicationContext(servletContext);

UserService userService = ctx.getBean(UserService.class);
```

| 方法 | 说明 |
|---|---|
| `getWebApplicationContext(ServletContext)` | 按固定 key 获取容器，取不到返回 null |
| `getWebApplicationContext(ServletContext, String attrName)` | 按指定 key 获取 |
| `getRequiredWebApplicationContext(ServletContext)` | 取不到则抛异常 |

## 六、ContextLoaderListener 与 ContextLoader

`spring-web` 中**整合 Web 环境的核心组件**，两者分工明确：

- `ContextLoaderListener`：实现 `ServletContextListener`，负责**监听应用启动 / 销毁**；
- `ContextLoader`：真正**创建容器**的逻辑，由监听器委托调用。

```java
public class ContextLoaderListener extends ContextLoader
        implements ServletContextListener {

    @Override
    public void contextInitialized(ServletContextEvent event) {
        // 委托 ContextLoader 创建根容器
        initWebApplicationContext(event.getServletContext());
    }

    @Override
    public void contextDestroyed(ServletContextEvent event) {
        closeWebApplicationContext(event.getServletContext());
    }
}
```

**执行流程**

```text
Tomcat 启动
   │
   ▼
ContextLoaderListener.contextInitialized()
   │
   └─ ContextLoader.initWebApplicationContext(servletContext)
          ① 读取 contextConfigLocation 配置
          ② 创建 WebApplicationContext（Xml / Annotation）
          ③ refresh() 启动容器
          ④ 以固定 key 存入 ServletContext
   ▼
应用运行：WebApplicationContextUtils 获取根容器
   ▼
Tomcat 关闭 → contextDestroyed() → 关闭并移除容器
```

## 七、WebApplicationInitializer（编程式替代 web.xml）

Spring 3.1+ 提供 `WebApplicationInitializer`，在 **Servlet 3.0+** 环境下可**完全替代 `web.xml`**。

```java
public class MyWebAppInitializer implements WebApplicationInitializer {

    @Override
    public void onStartup(ServletContext sc) {
        // ① 创建注解驱动的 Web 容器
        AnnotationConfigWebApplicationContext ctx =
                new AnnotationConfigWebApplicationContext();
        ctx.register(SpringConfig.class);

        // ② 注册 ContextLoaderListener（等价于 web.xml 的 <listener>）
        sc.addListener(new ContextLoaderListener(ctx));

        // ③ 注册 DispatcherServlet（属于 spring-webmvc 能力）
        //    ...
    }
}
```

**web.xml 写法 vs 编程式写法**

| 维度 | web.xml | WebApplicationInitializer |
|---|---|---|
| 配置位置 | XML 文件 | Java 类 |
| 监听器 | `<listener>` | `sc.addListener(...)` |
| 参数 | `<context-param>` | 代码中直接设置 |
| 优点 | 直观、集中 | 类型安全、便于条件化配置 |
| 代表 | SSM 项目 | SpringBoot 底层 |

## 八、父子容器关系（重点）

`spring-web` 负责**根容器**，`spring-webmvc` 负责**子容器**，二者配合是整合的关键。

```text
ServletContext（应用域）
   │
   ├─ 根容器（ContextLoaderListener 创建）
   │     WebApplicationContext
   │     管理：Service、Dao、事务、数据源……
   │
   └─ 子容器（DispatcherServlet 创建）
         WebApplicationContext
         管理：Controller、视图解析器……
         parent = 根容器
```

| 维度 | 根容器 | 子容器 |
|---|---|---|
| 创建者 | `ContextLoaderListener` | `DispatcherServlet` |
| 存储 key | `ROOT_WEB_APPLICATION_CONTEXT_ATTRIBUTE` | 与 Servlet 名相关 |
| 管理对象 | Service、Dao | Controller 等 Web 层 Bean |
| 访问关系 | **子可访问父，父不能访问子** | —— |

> **记忆点**：子容器找 Bean 时若自身没有，会**向上委托给父容器**，因此 Controller 能注入 Service，而 Service 无法注入 Controller。

## 九、spring-web 提供的其他常用组件

| 组件 | 作用 |
|---|---|
| `CharacterEncodingFilter` | 统一请求 / 响应字符编码 |
| `OncePerRequestFilter` | 保证一次请求只执行一次的 Filter 基类 |
| `HiddenHttpMethodFilter` | 将 POST 转为 PUT / DELETE |
| `CorsFilter` | 跨域处理 |
| `MultipartResolver` | 文件上传解析 |
| `RestTemplate` | 同步 HTTP 客户端，用于调用第三方接口 |
| `ServletContextAware` | 让 Bean 拿到 `ServletContext` |

## 十、核心要点总结

- **spring-web** 是 Spring 与 Web 环境集成的基础模块，是 **spring-webmvc 的依赖基础**；
- 核心接口 **`WebApplicationContext`** 扩展自 `ApplicationContext`，固定在 `ServletContext` 中存储根容器；
- **`ContextLoaderListener` + `ContextLoader`** 负责在应用启动时创建并管理根容器；
- **`WebApplicationContextUtils`** 提供全局获取容器的工具方法；
- **`WebApplicationInitializer`** 可在 Servlet 3.0+ 下替代 `web.xml`；
- 与 spring-webmvc 配合形成 **父子容器**：子容器可访问父容器（Controller → Service），父容器不可访问子容器。

---

