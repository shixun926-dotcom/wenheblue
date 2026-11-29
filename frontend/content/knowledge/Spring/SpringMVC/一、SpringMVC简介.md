# 一、SpringMVC 简介

## 目录

- [[#SpringMVC 概述]]
- [[#SpringMVC 快速入门]]
    - [[#1. 导入 spring-mvc 坐标]]
    - [[#2. 配置前端控制器 DispatcherServlet]]
    - [[#3. 编写 Controller 并交给 SpringMVC 容器管理]]
    - [[#4. 快速入门核心小结]]
- [[#页面报 500 错误（常见原因排查）]]
- [[#Controller 中访问容器中的 Bean]]
- [[#SpringMVC 关键组件浅析]]
    - [[#描述]]
    - [[#常用组件]]
    - [[#处理映射器（HandlerMapping）]]
    - [[#处理适配器（HandlerAdapter）]]
    - [[#视图解析器（ViewResolver）]]
    - [[#图示]]
- [[#SpringMVC 加载组件策略]]
    - [[#1. 默认加载策略]]
    - [[#2. 优先级策略]]
    - [[#3. 加载时机]]
- [[#学习速记]]

---


## SpringMVC 概述

SpringMVC 是 Spring 框架提供的 **Web 层（表现层）框架**，基于 Java 实现的 **轻量级 MVC 模型**。它是 Spring 家族的一部分，能与 Spring 容器无缝整合。

| 概念 | 说明 |
| --- | --- |
| **M（Model）** | 模型，封装数据与业务逻辑（JavaBean、Service、Dao） |
| **V（View）** | 视图，负责数据展示（JSP、Thymeleaf、JSON） |
| **C（Controller）** | 控制器，接收请求、调用业务、返回结果 |

**核心思想：** 围绕一个前端控制器 `DispatcherServlet` 展开，所有请求先经过它，再由它统一调度各组件完成处理。

**优点：**

- 结构清晰，职责分明（M / V / C 分离）
- 与 Spring 无缝整合，可复用 Spring 的 IoC / AOP
- 支持灵活的 URL 映射、数据绑定、参数校验
- 组件化设计，各组件可插拔替换

---

## SpringMVC 快速入门

### 1. 导入 spring-mvc 坐标

```xml
<dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-webmvc</artifactId>
    <version>5.3.29</version>
</dependency>
```

> `spring-webmvc` 会自动依赖 `spring-web`、`spring-context` 等模块。打包方式需为 `war`，并配置 `maven-war-plugin` 或 `failOnMissingWebXml=false`。

### 2. 配置前端控制器 DispatcherServlet

在 `web.xml` 中注册：

```xml
<servlet>
    <servlet-name>dispatcherServlet</servlet-name>
    <servlet-class>org.springframework.web.servlet.DispatcherServlet</servlet-class>
    <!-- 指定 SpringMVC 配置文件位置 -->
    <init-param>
        <param-name>contextConfigLocation</param-name>
        <param-value>classpath:spring-mvc.xml</param-value>
    </init-param>
    <!-- 容器启动时创建，而不是第一次请求时 -->
    <load-on-startup>1</load-on-startup>
</servlet>

<servlet-mapping>
    <servlet-name>dispatcherServlet</servlet-name>
    <!-- 拦截所有请求 -->
    <url-pattern>/</url-pattern>
</servlet-mapping>
```

> `/` 拦截除 JSP 外的所有请求；`/*` 会连 JSP 一起拦截，导致视图无法解析，**不要用 `/*`**。

### 3. 编写 Controller 并交给 SpringMVC 容器管理

**Controller 类：**

```java
@Controller
public class HelloController {

    @RequestMapping("/hello")
    @ResponseBody
    public String hello() {
        return "hello springmvc";
    }
}
```

**spring-mvc.xml：**

```xml
<!-- 开启注解驱动 -->
<mvc:annotation-driven/>

<!-- 扫描 Controller，交给 SpringMVC 容器管理 -->
<context:component-scan base-package="com.example.controller"/>
```

**访问：** `http://localhost:8080/项目名/hello`

### 4. 快速入门核心小结

| 步骤 | 内容 | 关键点 |
| --- | --- | --- |
| ① 导入坐标 | `spring-webmvc` | war 打包 |
| ② 配置前端控制器 | `DispatcherServlet` | `/` 映射，`load-on-startup=1` |
| ③ 编写 Controller | `@Controller` + `@RequestMapping` | 扫描进 SpringMVC 容器 |

---

## 页面报 500 错误（常见原因排查）

| 报错信息关键词 | 可能原因 | 解决方式 |
| --- | --- | --- |
| `NoClassDefFoundError: javax/servlet/...` | 缺少 servlet-api | 加 `provided` 依赖 |
| `NoSuchMethodException` / 版本冲突 | Spring 版本与 JDK / 依赖不一致 | 统一版本 |
| `404`（非 500） | 映射路径错误 | 检查 `@RequestMapping` 与 URL |
| `No mapping found` | Controller 未被扫描 | 检查 `component-scan` 包路径 |
| `ClassNotFoundException: DispatcherServlet` | 缺少 spring-webmvc 坐标 | 引入依赖 |
| 中文乱码 | 未配置字符编码过滤器 | 配置 `CharacterEncodingFilter` |
| 空指针 / Bean 找不到 | Controller 未交给容器管理 | 加 `@Controller` 并扫描 |

> **排查思路**：看控制台第一行异常链 → 定位是「依赖缺失 / 扫描不到 / 映射错误 / 参数问题」哪一类。

---

## Controller 中访问容器中的 Bean

Controller 本身就是 Spring 容器里的 Bean，因此可以像普通 Spring Bean 一样**注入其他 Bean**。

```java
@Controller
public class UserController {

    @Autowired        // 注入 Service
    private UserService userService;

    @RequestMapping("/user")
    @ResponseBody
    public String getUser(Integer id) {
        return userService.findById(id).toString();
    }
}
```

**要点：**

- Controller 由 **SpringMVC 容器** 管理，Service/Dao 由 **Spring 父容器** 管理。
- 子容器（SpringMVC）可以访问父容器（Spring）的 Bean，**反之不行**。
- 因此需要保证两个容器都配置了对应的 `component-scan`：
  - Spring 容器：扫描 Service、Dao（排除 Controller）
  - SpringMVC 容器：只扫描 Controller

```xml
<!-- SpringMVC 容器：只扫 Controller -->
<context:component-scan base-package="com.example"
                        use-default-filters="false">
    <context:include-filter type="annotation"
        expression="org.springframework.stereotype.Controller"/>
</context:component-scan>
```

> **易错点**：若 Controller 被扫进 Spring 父容器、而父容器无 MVC 组件，`@RequestMapping` 会失效导致 404。

---

## SpringMVC 关键组件浅析

### 描述

`DispatcherServlet` 是前端控制器，本身不处理业务，而是**把请求分发给各个组件**，各组件各司其职，形成一条清晰的请求处理链。

### 常用组件

| 组件 | 接口 | 作用 |
| --- | --- | --- |
| **处理器映射器** | `HandlerMapping` | 根据请求 URL 找到对应的处理器（Handler/Controller 方法） |
| **处理器适配器** | `HandlerAdapter` | 按规则去调用处理器（执行目标方法）；屏蔽不同类型的 Handler |
| **视图解析器** | `ViewResolver` | 将逻辑视图名解析为具体物理视图（如 `index` → `/WEB-INF/jsp/index.jsp`） |

**其他组件：**

| 组件 | 接口 | 作用 |
| --- | --- | --- |
| 前端控制器 | `DispatcherServlet` | 全局调度中心 |
| 处理器 | `Handler` | 开发者编写的 Controller（`@Controller`） |
| 异常解析器 | `HandlerExceptionResolver` | 统一处理异常 |
| 参数绑定 | `HandlerMethodArgumentResolver` | 把请求参数绑定到方法形参 |

### 处理映射器（HandlerMapping）

- 根据 `@RequestMapping` 注解**建立 URL 与方法的映射关系**。
- 常用实现：`RequestMappingHandlerMapping`（注解方式）。

### 处理适配器（HandlerAdapter）

- 负责**真正调用**处理器方法，并做参数绑定、返回值处理。
- 常用实现：`RequestMappingHandlerAdapter`（注解方式）。
- **设计意义**：让 DispatcherServlet 不用关心具体 Handler 的类型，统一通过适配器调用。

### 视图解析器（ViewResolver）

- 将 Controller 返回的**逻辑视图名**，拼前后缀解析为**物理视图路径**。

```xml
<bean class="org.springframework.web.servlet.view.InternalResourceViewResolver">
    <property name="prefix" value="/WEB-INF/jsp/"/>
    <property name="suffix" value=".jsp"/>
</bean>
```

> 返回 `"index"` → 解析为 `/WEB-INF/jsp/index.jsp`。
> 若使用 `@ResponseBody` / `@RestController`，则不走视图解析器，直接把数据写回响应体。

### 图示

![](/knowledge-assets/%7B16045C4B-A903-44C2-9916-76946A844F6F%7D.png)

**请求处理流程（补充文字版）：**

```
浏览器请求
    │
    ▼
DispatcherServlet（前端控制器）
    │  ① 交给 HandlerMapping
    ▼
HandlerMapping ──► 返回 HandlerExecutionChain（Handler + 拦截器）
    │  ② 交给 HandlerAdapter
    ▼
HandlerAdapter ──► 调用 Controller 方法
    │  ③ 返回 ModelAndView
    ▼
ViewResolver ──► 解析逻辑视图名为物理视图
    │  ④ 渲染视图
    ▼
响应浏览器
```

---

## SpringMVC 加载组件策略

SpringMVC 的组件**不是全部手动配置**，而是遵循「**默认配置 + 按需覆盖**」策略。

### 1. 默认加载策略

| 方式 | 说明 |
| --- | --- |
| XML 默认 | 启动时自动加载 `DispatcherServlet.properties` 中的默认组件 |
| 注解驱动 | `<mvc:annotation-driven/>` / `@EnableWebMvc` 注册注解版组件 |

**默认组件配置文件：** `org/springframework/web/servlet/DispatcherServlet.properties`

```
HandlerMapping = RequestMappingHandlerMapping, BeanNameUrlHandlerMapping, ...
HandlerAdapter = RequestMappingHandlerAdapter, HttpRequestHandlerAdapter, ...
ViewResolver   = InternalResourceViewResolver, ...
```

### 2. 优先级策略

| 场景 | 结果 |
| --- | --- |
| 未配置某组件 | 使用 `DispatcherServlet.properties` 中的默认组件 |
| 配置了自定义组件 | **优先使用自定义**，覆盖默认 |
| 使用 `<mvc:annotation-driven/>` | 自动注册注解版组件（替代旧版非注解组件） |

### 3. 加载时机

```
Tomcat 启动
    │
    ▼
DispatcherServlet 初始化（initStrategies）
    │
    ├─ 从 SpringMVC 容器中查找自定义组件
    │      有 → 使用自定义
    │      无 → 加载 DispatcherServlet.properties 默认组件
    ▼
组件就绪，等待请求
```

> **核心结论**：SpringMVC 采用「**约定优于配置**」—— 不配也能跑（用默认），配了就覆盖（用自定义）。

---

## 学习速记

- **本质**：SpringMVC = 前端控制器 `DispatcherServlet` + 三大核心组件（映射器、适配器、视图解析器）。
- **快速入门三步**：导坐标 → 配 DispatcherServlet → 写 Controller 并扫描。
- **访问 Bean**：Controller 在子容器，可访问父容器的 Service；父子容器扫描范围要分清。
- **组件职责**：映射器「找方法」，适配器「调方法」，视图解析器「找页面」。
- **加载策略**：默认（DispatcherServlet.properties）+ 自定义覆盖 + `<mvc:annotation-driven/>` 注解增强。
- **易错点**：`url-pattern` 用 `/` 而非 `/*`；Controller 别被扫进 Spring 父容器。

