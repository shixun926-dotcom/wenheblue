## 目录

- [[#1. 传统开发 vs 全注解开发]]
- [[#2. spring-mvc.xml 中组件转化为注解形式]]
    - [[#2.1 XML → 注解 / Java 配置 对照表]]
    - [[#2.2 核心配置类示例]]
- [[#3. DispatcherServlet 加载核心配置类]]
    - [[#3.1 使用 AbstractAnnotationConfigDispatcherServletInitializer]]
- [[#4. 消除 web.xml]]
    - [[#4.1 为什么能去掉]]
    - [[#4.2 类继承关系]]
    - [[#4.3 补充说明]]
- [[#5. 完整示例（三件套）]]
- [[#速查表]]
- [[#面试速记]]
    - [[#本次补充说明]]

---

> [!info] 什么是全注解开发
> 传统 SpringMVC 依赖两个 XML 文件：
> - **`web.xml`**：注册 `DispatcherServlet`、配置映射与参数。
> - **`spring-mvc.xml`**：声明组件扫描、注解驱动、视图解析器、拦截器等。
>
> **全注解开发**就是用 **Java 配置类 + 注解** 替代 XML，做到"零 XML 配置"，提升可维护性与类型安全性。

---

## 1. 传统开发 vs 全注解开发

| 对比项 | 传统 XML 方式 | 全注解方式 |
| --- | --- | --- |
| 容器启动配置 | `web.xml` | `WebApplicationInitializer` 实现类 |
| SpringMVC 组件 | `spring-mvc.xml` | `@Configuration` + `@EnableWebMvc` |
| 组件扫描 | `<context:component-scan>` | `@ComponentScan` |
| 视图解析器 | `<bean>` 声明 | `@Bean` 方法 |
| 可维护性 | 分散、无编译期校验 | 集中、强类型、IDE 友好 |

---

## 2. spring-mvc.xml 中组件转化为注解形式

### 2.1 XML → 注解 / Java 配置 对照表

| XML 配置 | Java 注解 / 配置 | 说明 |
| --- | --- | --- |
| `<context:component-scan base-package="..."/>` | `@ComponentScan("...")` | 扫描 `@Controller`、`@Service` 等组件 |
| `<mvc:annotation-driven/>` | `@EnableWebMvc` | 开启注解驱动，注册处理器映射器与适配器 |
| `<bean class="InternalResourceViewResolver">` | `@Bean` 返回视图解析器 | 配置视图前缀 / 后缀 |
| `<mvc:default-servlet-handler/>` | 实现 `WebMvcConfigurer#configureDefaultServletHandling` | 放行静态资源 |
| `<mvc:interceptors>` | 实现 `WebMvcConfigurer#addInterceptors` | 注册拦截器 |
| `<mvc:resources mapping="..." location="..."/>` | 实现 `WebMvcConfigurer#addResourceHandlers` | 静态资源映射 |

### 2.2 核心配置类示例

```java
@Configuration
@ComponentScan("com.itheima.controller")   // 替代 <context:component-scan>
@EnableWebMvc                              // 替代 <mvc:annotation-driven>
public class SpringMvcConfig implements WebMvcConfigurer {

    // 替代 spring-mvc.xml 中的视图解析器 <bean>
    @Bean
    public InternalResourceViewResolver viewResolver() {
        InternalResourceViewResolver resolver = new InternalResourceViewResolver();
        resolver.setPrefix("/WEB-INF/views/");
        resolver.setSuffix(".jsp");
        return resolver;
    }

    // 替代 <mvc:default-servlet-handler/>
    @Override
    public void configureDefaultServletHandling(DefaultServletHandlerConfigurer configurer) {
        configurer.enable();
    }

    // 替代 <mvc:interceptors>
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LoginInterceptor())
                .addPathPatterns("/**")
                .excludePathPatterns("/login", "/css/**");
    }
}
```

> [!note] `@EnableWebMvc` 做了什么
> 等价于 `<mvc:annotation-driven/>`，会向容器注册：
> - `RequestMappingHandlerMapping`（处理器映射器）
> - `RequestMappingHandlerAdapter`（处理器适配器）
> - 各类 `HttpMessageConverter`（JSON 转换等）
>
> 没有它，`@RequestMapping` 注解将不会被识别。

---

## 3. DispatcherServlet 加载核心配置类

传统方式通过 `web.xml` 的 `<init-param>` 指定 `contextConfigLocation`；全注解方式则**通过 Java 类注册 `DispatcherServlet` 并指定配置类**。

### 3.1 使用 AbstractAnnotationConfigDispatcherServletInitializer

```java
public class ServletContainersInitConfig
        extends AbstractAnnotationConfigDispatcherServletInitializer {

    // 根容器（Spring 上下文）：Service、Dao 等
    @Override
    protected Class<?>[] getRootConfigClasses() {
        return new Class[]{SpringConfig.class};
    }

    // Servlet 容器（SpringMVC 上下文）：Controller、视图解析器等
    @Override
    protected Class<?>[] getServletConfigClasses() {
        return new Class[]{SpringMvcConfig.class};
    }

    // 替代 <url-pattern>，"/" 表示拦截所有请求
    @Override
    protected String[] getServletMappings() {
        return new String[]{"/"};
    }

    // 可选：注册过滤器 / 监听器（替代 web.xml 中的 <filter>、<listener>）
    @Override
    protected Filter[] getServletFilters() {
        CharacterEncodingFilter filter = new CharacterEncodingFilter();
        filter.setEncoding("UTF-8");
        filter.setForceEncoding(true);
        return new Filter[]{filter};
    }
}
```

| 重写方法 | 作用 | 对应的 web.xml 配置 |
| --- | --- | --- |
| `getRootConfigClasses()` | 根容器配置类 | `ContextLoaderListener` 的 `contextConfigLocation` |
| `getServletConfigClasses()` | SpringMVC 配置类 | `DispatcherServlet` 的 `contextConfigLocation` |
| `getServletMappings()` | 请求映射路径 | `<servlet-mapping><url-pattern>` |
| `getServletFilters()` | 注册过滤器 | `<filter>` / `<filter-mapping>` |

---

## 4. 消除 web.xml

### 4.1 为什么能去掉

- **Servlet 3.0+** 引入 `ServletContainerInitializer`（SPI 规范）。
- Spring 通过 `SpringServletContainerInitializer`（在 `META-INF/services` 中注册）自动加载所有 **`WebApplicationInitializer`** 实现类。
- `AbstractAnnotationConfigDispatcherServletInitializer` 正是 `WebApplicationInitializer` 的实现，所以只需写一个 Java 类，容器启动时就会自动执行，无需 `web.xml`。

### 4.2 类继承关系

```
WebApplicationInitializer (接口)
        ▲
        │
AbstractDispatcherServletInitializer
        ▲
        │
AbstractAnnotationConfigDispatcherServletInitializer   ← 常用
```

### 4.3 补充说明

- 若项目的 Servlet 版本 **低于 3.0**（如 Tomcat 6 及更早），仍需保留 `web.xml`（可留空骨架）。
- 若使用了 `web.xml` 与 `WebApplicationInitializer` 同时存在的场景，注意两者的等价配置不要重复。

> [!important] 去掉 web.xml 的前提
> 项目必须运行在 **支持 Servlet 3.0+ 的容器**（Tomcat 7+）上，且 `web.xml` 的 `metadata-complete` 不能为 `true`。

---

## 5. 完整示例（三件套）

| 文件 | 作用 |
| --- | --- |
| `SpringConfig.java` | Spring 根容器配置（Service、Dao、数据源等） |
| `SpringMvcConfig.java` | SpringMVC 配置（Controller、视图、拦截器） |
| `ServletContainersInitConfig.java` | 注册 `DispatcherServlet`，替代 `web.xml` |

```java
// 1. Spring 根容器
@Configuration
@ComponentScan({"com.itheima.service", "com.itheima.dao"})
public class SpringConfig { }

// 2. SpringMVC 容器（见 2.2 节）

// 3. 启动类（见 3.1 节）
```

---

## 速查表

| 需求 | 实现方式 |
| --- | --- |
| 替代 `<context:component-scan>` | `@ComponentScan` |
| 替代 `<mvc:annotation-driven/>` | `@EnableWebMvc` |
| 替代视图解析器 `<bean>` | `@Bean` 返回 `InternalResourceViewResolver` |
| 替代 `<mvc:default-servlet-handler/>` | `WebMvcConfigurer#configureDefaultServletHandling` |
| 替代 `<mvc:interceptors>` | `WebMvcConfigurer#addInterceptors` |
| 替代 `DispatcherServlet` 注册 | 实现 `AbstractAnnotationConfigDispatcherServletInitializer` |
| 替代 `web.xml` | `ServletContainerInitializer`（Spring 自动加载 SPI） |
| 注册过滤器 | `getServletFilters()` |

---

## 面试速记

- **全注解开发的三步**：①`spring-mvc.xml` 组件转注解；②`DispatcherServlet` 加载核心配置类；③消除 `web.xml`。
- **`@EnableWebMvc` 的等价物**：`<mvc:annotation-driven/>`，负责注册处理器映射器 / 适配器与消息转换器。
- **为什么能去掉 web.xml**：Servlet 3.0 的 `ServletContainerInitializer`（SPI）机制 + Spring 的 `SpringServletContainerInitializer` 自动加载 `WebApplicationInitializer` 实现类。
- **`AbstractAnnotationConfigDispatcherServletInitializer` 三个核心方法**：`getRootConfigClasses()`、`getServletConfigClasses()`、`getServletMappings()`。
- **前提**：Servlet 3.0+ 容器（Tomcat 7+）。
- **记忆口诀**：**配置类替代 XML，启动类替代 web.xml。**

---

> [!tip] 相关笔记
> - 拦截器用法详见 [[四、SpringMVC的拦截器]]。

---

### 本次补充说明

- 三个要点分别扩写为**独立小节**，逻辑更清晰。
- 补充了 **XML → 注解对照表**、**方法对照表**、**继承关系图**，便于对照记忆。
- 新增**完整示例（三件套）**与**速查表**、**面试速记**，与前几篇笔记结构保持统一。
- 使用 `> [!info]`、`> [!note]`、`> [!important]`、`> [!tip]` Callout，Obsidian 渲染更友好。

需要的话，我可以把这段直接写入并替换当前笔记的全文。