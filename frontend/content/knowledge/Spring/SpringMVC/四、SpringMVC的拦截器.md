## 目录

- [[#1. 拦截器 Interceptor 简介]]
- [[#2. Filter 和 Interceptor 比较]]
    - [[#2.1 技术范畴]]
    - [[#2.2 拦截 / 过滤资源]]
    - [[#2.3 执行时机]]
    - [[#三者对比总览]]
- [[#3. 拦截器快速入门]]
    - [[#3.1 实现 HandlerInterceptor]]
    - [[#三个核心方法]]
    - [[#3.2 配置拦截器（XML）]]
    - [[#3.3 配置拦截器（Java 配置类）]]
- [[#4. 拦截器执行顺序]]
    - [[#4.1 单个拦截器的执行流程]]
    - [[#4.2 多个拦截器的执行顺序（链式）]]
    - [[#4.3 中断场景]]
- [[#5. 拦截器执行原理]]
    - [[#5.1 核心组件]]
    - [[#5.2 执行流程]]
    - [[#5.3 关键源码位置]]
- [[#综合对比：Filter vs Interceptor vs AOP]]
- [[#速查表]]
- [[#面试速记]]

---

## 1. 拦截器 Interceptor 简介

**拦截器（Interceptor）** 是 SpringMVC 提供的一种机制，用于在**请求到达 Controller 前后**进行统一处理，如：

- 登录校验、权限控制
- 日志记录
- 性能监控
- 字符编码、跨域处理

它基于 **AOP（面向切面）思想**，与 Servlet 规范中的 **Filter（过滤器）** 功能相似，但归属的技术体系不同。

---

## 2. Filter 和 Interceptor 比较

### 2.1 技术范畴

| 对比项 | Filter（过滤器） | Interceptor（拦截器） |
| --- | --- | --- |
| 技术规范 | **Servlet 规范**（JavaWeb） | **SpringMVC 框架**（Spring） |
| 依赖容器 | 依赖 Servlet 容器（Tomcat） | 依赖 Spring 容器 |
| 实现接口 | `javax.servlet.Filter` | `HandlerInterceptor` |
| 是否可获取 IoC 容器 | 较难（需借助工具类） | 可直接注入 Spring Bean |

> 简单说：Filter 属于 Servlet 层，Interceptor 属于 SpringMVC 层，后者能更方便地使用 Spring 的依赖注入。

### 2.2 拦截 / 过滤资源

| 对比项 | Filter | Interceptor |
| --- | --- | --- |
| 拦截范围 | **所有请求**（包括静态资源、jsp 等） | 只拦截 **DispatcherServlet 处理的请求**（可指定路径） |
| 是否可指定路径 | 通过 `url-pattern` 配置 | 通过 `<mvc:interceptor>` 的 `path` 配置 |
| 典型用途 | 字符编码、跨域、请求包装 | 登录校验、权限校验、日志 |

### 2.3 执行时机

- **Filter**：在 **DispatcherServlet 之前**执行，请求进入 Servlet 容器后即被拦截。
- **Interceptor**：在 **DispatcherServlet 之后、Controller 之前**执行。
- 一个请求的完整链路：

```
请求 → Filter → DispatcherServlet → Interceptor.preHandle
     → Controller → Interceptor.postHandle
     → 视图渲染 → Interceptor.afterCompletion
     → Filter（doFilter 后置逻辑）→ 响应
```

> 核心记忆：**Filter 包在 DispatcherServlet 外，Interceptor 包在 Controller 外。**

### 三者对比总览

| 对比项 | Filter | Interceptor | AOP |
| --- | --- | --- | --- |
| 技术层 | Servlet 规范 | SpringMVC | Spring AOP |
| 拦截对象 | 所有请求 | 请求（Controller 方法） | 方法 |
| 依赖容器 | Servlet 容器 | Spring 容器 | Spring 容器 |
| 能否拿到 Bean | 困难 | 容易 | 容易 |

---

## 3. 拦截器快速入门

### 3.1 实现 HandlerInterceptor

```java
public class LoginInterceptor implements HandlerInterceptor {

    // Controller 方法执行前调用：返回 true 放行，返回 false 拦截
    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {
        System.out.println("preHandle 执行");
        // 登录校验示例
        Object user = request.getSession().getAttribute("user");
        if (user == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return false;
        }
        return true;
    }

    // Controller 方法执行后、视图渲染前调用
    @Override
    public void postHandle(HttpServletRequest request,
                           HttpServletResponse response,
                           Object handler,
                           ModelAndView modelAndView) throws Exception {
        System.out.println("postHandle 执行");
    }

    // 整个请求完成后调用（视图渲染之后），常用于资源清理
    @Override
    public void afterCompletion(HttpServletRequest request,
                                HttpServletResponse response,
                                Object handler,
                                Exception ex) throws Exception {
        System.out.println("afterCompletion 执行");
    }
}
```

### 三个核心方法

| 方法 | 执行时机 | 返回值 | 常用场景 |
| --- | --- | --- | --- |
| `preHandle` | Controller **之前** | `boolean`（false 则中断） | 登录校验、权限校验 |
| `postHandle` | Controller **之后、视图渲染之前** | `void` | 修改模型数据、统一埋点 |
| `afterCompletion` | **视图渲染之后** | `void` | 日志、资源清理 |

### 3.2 配置拦截器（XML）

```xml
<mvc:interceptors>
    <!-- 方式一：直接配置，拦截所有请求 -->
    <bean class="com.itheima.interceptor.LoginInterceptor"/>

    <!-- 方式二：指定拦截路径 -->
    <mvc:interceptor>
        <mvc:mapping path="/**"/>
        <mvc:exclude-mapping path="/login"/>
        <mvc:exclude-mapping path="/css/**"/>
        <bean class="com.itheima.interceptor.LoginInterceptor"/>
    </mvc:interceptor>
</mvc:interceptors>
```

### 3.3 配置拦截器（Java 配置类）

```java
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LoginInterceptor())
                .addPathPatterns("/**")
                .excludePathPatterns("/login", "/css/**", "/js/**");
    }
}
```

| 配置项 | 说明 |
| --- | --- |
| `<mvc:mapping>` / `addPathPatterns` | 指定要拦截的路径 |
| `<mvc:exclude-mapping>` / `excludePathPatterns` | 指定要排除的路径 |

---

## 4. 拦截器执行顺序

### 4.1 单个拦截器的执行流程

```
preHandle → Controller → postHandle → 视图渲染 → afterCompletion
```

### 4.2 多个拦截器的执行顺序（链式）

- **preHandle**：按**配置顺序**（正序）执行。
- **postHandle**：按**配置逆序**执行。
- **afterCompletion**：按**配置逆序**执行。

假设配置了拦截器 A、B：

```
请求 →
  A.preHandle
    B.preHandle
      Controller
    B.postHandle
  A.postHandle
  视图渲染
    B.afterCompletion
  A.afterCompletion
← 响应
```

> 记忆：**preHandle 正序进，postHandle / afterCompletion 倒序出**，类似"栈"的结构。

### 4.3 中断场景

- 若某个 `preHandle` 返回 `false`，则：
  - **后续拦截器不再执行**；
  - **Controller 不执行**；
  - 已执行过 `preHandle` 的拦截器，其 `afterCompletion` **仍会执行**（postHandle 不执行）。

例如 A 放行、B 返回 false：

```
A.preHandle → B.preHandle(false)
→ 跳过 Controller
→ B 无 afterCompletion（因其 preHandle 返回 false）
→ A.afterCompletion
```

---

## 5. 拦截器执行原理



### 5.1 核心组件

| 组件 | 职责 |
| --- | --- |
| **HandlerMapping** | 负责查找请求对应的 `Handler`（Controller 方法） |
| **HandlerExecutionChain** | 处理器执行链，内部持有 **Handler** 和 **拦截器列表（`List<HandlerInterceptor>`）** |
| **HandlerAdapter** | 负责调度 Handler 与拦截器的执行 |
| **DispatcherServlet** | 总调度器，统筹整个请求处理流程 |

### 5.2 执行流程

1. `DispatcherServlet` 收到请求，调用 `HandlerMapping` 查找 Handler。
2. `HandlerMapping` 返回一个 **HandlerExecutionChain**（包含 Handler + 所有匹配的拦截器）。
3. `DispatcherServlet` 通过 `HandlerAdapter` 调用执行链：
   - 依次调用每个拦截器的 `preHandle`；
   - 若全部返回 `true`，执行 **Handler（Controller 方法）**；
   - 执行每个拦截器的 `postHandle`；
   - 进行 **视图渲染**；
   - 执行每个拦截器的 `afterCompletion`。
4. 返回响应。

### 5.3 关键源码位置

- `DispatcherServlet#doDispatch`：核心调度方法。
- `HandlerExecutionChain#applyPreHandle`：执行所有 `preHandle`。
- `HandlerExecutionChain#applyPostHandle`：执行所有 `postHandle`。
- `HandlerExecutionChain#triggerAfterCompletion`：执行所有 `afterCompletion`。

```java
// DispatcherServlet#doDispatch 简化逻辑
HandlerExecutionChain mappedHandler = getHandler(processedRequest);
if (mappedHandler != null && !mappedHandler.applyPreHandle(processedRequest, response)) {
    return;   // preHandle 返回 false，直接中断
}
mv = ha.handle(processedRequest, response, mappedHandler.getHandler());  // 执行 Controller
applyDefaultViewName(processedRequest, mv);
mappedHandler.applyPostHandle(processedRequest, response, mv);
processDispatchResult(processedRequest, response, mappedHandler, mv, dispatchException);
// 内部会调用 triggerAfterCompletion
```

> [!tip] 记忆要点
> 三个方法的调用顺序可概括为：**preHandle 正序进 → Controller → postHandle 逆序出 → 视图渲染 → afterCompletion 逆序出**。

---

## 综合对比：Filter vs Interceptor vs AOP

| 对比项 | Filter | Interceptor | AOP |
| --- | --- | --- | --- |
| 技术范畴 | Servlet 规范 | SpringMVC | Spring AOP |
| 拦截范围 | 所有请求 | DispatcherServlet 请求 | 指定方法 |
| 执行时机 | Servlet 之前 | Controller 前后 | 方法前后 |
| 获取 IoC Bean | 困难 | 方便 | 方便 |
| 典型用途 | 编码、跨域 | 登录、权限、日志 | 事务、日志、缓存 |

---

## 速查表

| 功能 | 实现 / 配置 |
| --- | --- |
| 定义拦截器 | 实现 `HandlerInterceptor` 接口 |
| 前置拦截 | `preHandle`（返回 `boolean`） |
| 后置处理 | `postHandle` |
| 完成清理 | `afterCompletion` |
| XML 配置 | `<mvc:interceptors>` + `<mvc:mapping>` |
| Java 配置 | `WebMvcConfigurer#addInterceptors` |
| 排除路径 | `<mvc:exclude-mapping>` / `excludePathPatterns` |

---

## 面试速记

- **Filter 与 Interceptor 的区别**：技术范畴（Servlet vs SpringMVC）、拦截资源（所有请求 vs DispatcherServlet 请求）、执行时机（DispatcherServlet 前 vs Controller 前后）。
- **执行顺序**：`preHandle` 正序，`postHandle` / `afterCompletion` 逆序。
- **`preHandle` 返回 `false` 的后果**：后续拦截器和 Controller 不执行，但已放行拦截器的 `afterCompletion` 仍执行。
- **执行原理核心**：`HandlerMapping` 生成 `HandlerExecutionChain`（Handler + 拦截器列表），由 `DispatcherServlet#doDispatch` 依次回调三个方法。
- **记忆口诀**：Filter 包外面，Interceptor 包里面（包住 Controller）。

---

