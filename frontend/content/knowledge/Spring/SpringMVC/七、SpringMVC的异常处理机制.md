## 目录

- [[#1. SpringMVC 异常的处理流程]]
    - [[#1.1 完整流程]]
    - [[#1.2 分步说明]]
- [[#2. SpringMVC 的异常处理方式]]
    - [[#2.1 简单异常处理器（SimpleMappingExceptionResolver）]]
    - [[#2.2 自定义异常处理器（实现 HandlerExceptionResolver）]]
    - [[#2.3 注解方式（@ExceptionHandler / @ControllerAdvice）]]
    - [[#2.4 三种方式对比]]
- [[#3. 异常处理机制原理剖析]]
    - [[#3.1 核心源码]]
    - [[#3.2 执行逻辑小结]]
- [[#4. SpringMVC 常用的异常解析器]]
- [[#速查表]]
- [[#面试速记]]

---

> [!info] 本篇核心
> - **处理流程**：Controller 抛出的异常如何被 `DispatcherServlet` 捕获并交给解析器链处理。
> - **处理方式**：简单异常处理器、自定义异常处理器、注解方式（`@ExceptionHandler`）三种。
> - **原理剖析**：`HandlerExceptionResolver` 接口及 SpringMVC 内置的常用实现类。

---

## 1. SpringMVC 异常的处理流程

### 1.1 完整流程

```
Controller（或拦截器）抛出异常
        │
        ▼
DispatcherServlet#doDispatch  try-catch 捕获 → dispatchException
        │
        ▼
processDispatchResult(..., dispatchException)
        │
        ▼
processHandlerException(...)
        │
        ├─ 遍历所有 HandlerExceptionResolver
        │       └─ 调用 resolveException()，返回非 null 的 ModelAndView 即命中
        │
        ├─ 命中 → 返回 ModelAndView → 走正常视图渲染流程
        │
        └─ 未命中 → 重新抛出异常 → 交给 Servlet 容器（Tomcat）→ 返回 500 错误页
```

### 1.2 分步说明

| 步骤 | 位置 | 说明 |
| --- | --- | --- |
| ① 异常抛出 | Controller / 拦截器 | 业务代码或框架内部抛出 `Exception` |
| ② 异常捕获 | `DispatcherServlet#doDispatch` | `try-catch` 捕获后暂存到 `dispatchException` |
| ③ 结果处理 | `processDispatchResult()` | 判断是否有异常，有则进入异常处理分支 |
| ④ 异常解析 | `processHandlerException()` | 遍历解析器链，逐个尝试处理 |
| ⑤ 命中解析器 | `HandlerExceptionResolver#resolveException` | 返回非 null 的 `ModelAndView` 即处理成功 |
| ⑥ 未命中 | 抛出到容器 | 交由 Tomcat 处理，返回 500 |

> [!note] 关键点
> 异常处理发生在 **视图渲染之前**。一旦某个解析器返回了 `ModelAndView`，后续解析器不再执行，且流程回到正常的视图渲染分支。

---

## 2. SpringMVC 的异常处理方式

### 2.1 简单异常处理器（SimpleMappingExceptionResolver）

通过 XML 配置，把**异常类型映射到视图名**，适合简单场景。

```xml
<!-- spring-mvc.xml -->
<bean class="org.springframework.web.servlet.handler.SimpleMappingExceptionResolver">
    <!-- 异常类型 → 视图名 -->
    <property name="exceptionMappings">
        <map>
            <entry key="java.lang.ArithmeticException" value="error/arithmetic"/>
            <entry key="com.itheima.exception.MyException" value="error/custom"/>
        </map>
    </property>
    <!-- 默认错误视图 -->
    <property name="defaultErrorView" value="error/default"/>
    <!-- 异常对象放入 request 的属性名，默认 exception -->
    <property name="exceptionAttribute" value="ex"/>
</bean>
```

| 优点 | 缺点 |
| --- | --- |
| 零代码、配置简单 | 无法定制响应内容、无法返回 JSON |

### 2.2 自定义异常处理器（实现 HandlerExceptionResolver）

实现接口，自行决定返回的视图与数据，适合需要**编程式逻辑**的场景。

```java
public class MyExceptionResolver implements HandlerExceptionResolver {

    @Override
    public ModelAndView resolveException(HttpServletRequest request,
                                         HttpServletResponse response,
                                         Object handler, Exception ex) {
        ModelAndView mv = new ModelAndView();

        // 区分业务异常与系统异常
        if (ex instanceof MyException) {
            mv.addObject("msg", ex.getMessage());
            mv.setViewName("error/business");
        } else {
            mv.addObject("msg", "系统繁忙，请稍后重试");
            mv.setViewName("error/system");
        }
        return mv;   // 返回非 null 表示已处理
    }
}
```

```xml
<!-- 注册到容器 -->
<bean class="com.itheima.exception.MyExceptionResolver"/>
```

> [!important] 返回值的含义
> - 返回 `ModelAndView`：表示已处理，流程继续渲染视图。
> - 返回 `null`：表示未处理，交给下一个解析器；全部未命中则抛给容器。

### 2.3 注解方式（@ExceptionHandler / @ControllerAdvice）

现代开发**最常用**的方式，支持局部或全局处理，可返回 JSON。

```java
@RestControllerAdvice                       // 全局异常处理器（= @ControllerAdvice + @ResponseBody）
public class GlobalExceptionHandler {

    // 处理自定义业务异常
    @ExceptionHandler(MyException.class)
    public Result handleMyException(MyException e) {
        return Result.error(e.getMessage());
    }

    // 处理兜底异常
    @ExceptionHandler(Exception.class)
    public Result handleException(Exception e) {
        return Result.error("系统繁忙，请稍后重试");
    }
}
```

| 注解 | 作用范围 | 说明 |
| --- | --- | --- |
| `@ExceptionHandler` | 当前 Controller | 标注在方法上，处理指定异常 |
| `@ControllerAdvice` | 全局 | 组合多个 Controller 的 `@ExceptionHandler`，返回视图 |
| `@RestControllerAdvice` | 全局 | `@ControllerAdvice` + `@ResponseBody`，返回 JSON |

> [!tip] 方法可用的参数
> `@ExceptionHandler` 方法可注入：异常对象、`HttpServletRequest`、`HttpServletResponse`、`Model` 等；返回值可为 `ModelAndView`、`ResponseEntity`、普通对象（配合 `@ResponseBody`）。

### 2.4 三种方式对比

| 对比项 | 简单异常处理器 | 自定义异常处理器 | 注解方式 |
| --- | --- | --- | --- |
| 实现方式 | XML 配置 | 实现 `HandlerExceptionResolver` | `@ExceptionHandler` |
| 是否需编码 | 否 | 是 | 少量 |
| 能否返回 JSON | 难 | 可以 | 容易 |
| 粒度控制 | 粗 | 灵活 | 极灵活（按异常类型） |
| 推荐度 | 简单场景 | 特殊需求 | ⭐ 首选 |

---

## 3. 异常处理机制原理剖析

### 3.1 核心源码

```java
// DispatcherServlet#doDispatch  —— 捕获异常
try {
    ...
    mv = ha.handle(processedRequest, response, mappedHandler.getHandler());
    ...
    processDispatchResult(processedRequest, response, mappedHandler, mv, dispatchException);
} catch (Exception ex) {
    dispatchException = ex;          // 先暂存异常
} catch (Throwable err) {
    dispatchException = new NestedServletException("Handler dispatch failed", err);
}
```

```java
// DispatcherServlet#processDispatchResult  —— 分支判断
private void processDispatchResult(..., Exception exception) throws Exception {
    ModelAndView mv = null;
    if (exception != null) {
        // 有异常 → 交给异常解析器
        mv = processHandlerException(request, response, handler, exception);
    }
    ...
}
```

```java
// DispatcherServlet#processHandlerException  —— 遍历解析器链
protected ModelAndView processHandlerException(HttpServletRequest request,
                                               HttpServletResponse response,
                                               Object handler, Exception ex) throws Exception {
    ModelAndView exMv = null;
    if (this.handlerExceptionResolvers != null) {
        for (HandlerExceptionResolver resolver : this.handlerExceptionResolvers) {
            exMv = resolver.resolveException(request, response, handler, ex);
            if (exMv != null) {
                break;               // 命中即停止
            }
        }
    }
    if (exMv != null) {
        return exMv;
    }
    throw ex;                        // 全部未命中 → 抛给容器
}
```

### 3.2 执行逻辑小结

- `doDispatch` 用 **`try-catch`** 兜住整个 Handler 执行过程；
- 异常被暂存后，由 `processHandlerException` **按顺序遍历解析器链**；
- **哪个解析器先返回非 null，就用哪个**，后续解析器不再执行；
- 全部返回 null 时**重新抛出**，由 Servlet 容器兜底（返回 500）。

---

## 4. SpringMVC 常用的异常解析器

| 接口或类 | 说明 |
| --- | --- |
| `HandlerExceptionResolver` | **顶层接口**，定义 `resolveException()`，所有异常解析器的规范 |
| `AbstractHandlerExceptionResolver` | **抽象基类**，封装日志、`mappedHandlers` 等公共逻辑 |
| `SimpleMappingExceptionResolver` | 简单异常处理器，将异常类型映射到视图名（XML 配置） |
| `DefaultHandlerExceptionResolver` | **默认解析器**，处理 SpringMVC 标准异常（如 404、405、400） |
| `ResponseStatusExceptionResolver` | 处理 `@ResponseStatus` 注解标注的异常 |
| `ExceptionHandlerExceptionResolver` | 处理 `@ExceptionHandler` 注解（注解方式的核心实现，优先级最高） |
| `HandlerExceptionResolverComposite` | 组合多个解析器，按顺序依次调用 |

> [!note] 默认解析器的注册顺序
> `@EnableWebMvc` / `<mvc:annotation-driven/>` 会注册三个默认解析器，**执行顺序为**：
> 1. `ExceptionHandlerExceptionResolver` → 处理 `@ExceptionHandler`
> 2. `ResponseStatusExceptionResolver` → 处理 `@ResponseStatus`
> 3. `DefaultHandlerExceptionResolver` → 处理标准异常（兜底）
>
> 若自定义解析器需优先执行，可通过 `Ordered` 接口或 `order` 属性调整优先级。

---

## 速查表

| 需求 | 实现方式 |
| --- | --- |
| 异常类型 → 视图名（无代码） | `SimpleMappingExceptionResolver`（XML） |
| 编程式处理异常 | 实现 `HandlerExceptionResolver` |
| 单个 Controller 处理异常 | `@ExceptionHandler` |
| 全局处理、返回 JSON | `@RestControllerAdvice` + `@ExceptionHandler` |
| 标注 HTTP 状态码 | `@ResponseStatus` |
| 顶层接口 | `HandlerExceptionResolver` |
| 注解方式核心实现类 | `ExceptionHandlerExceptionResolver` |

---

## 面试速记

- **异常处理流程**：Controller 抛异常 → `doDispatch` 捕获 → `processDispatchResult` → `processHandlerException` 遍历解析器链 → 命中则渲染，未命中抛给容器返回 500。
- **三种处理方式**：简单异常处理器（XML 映射）、自定义异常处理器（实现接口）、注解方式（`@ExceptionHandler`，首选）。
- **`resolveException` 返回值**：非 null 表示已处理，null 表示放行给下一个解析器。
- **常用解析器**：`HandlerExceptionResolver`（接口）、`SimpleMappingExceptionResolver`、`DefaultHandlerExceptionResolver`、`ResponseStatusExceptionResolver`、`ExceptionHandlerExceptionResolver`。
- **默认解析器优先级**：`ExceptionHandlerExceptionResolver` > `ResponseStatusExceptionResolver` > `DefaultHandlerExceptionResolver`。
- **记忆口诀**：**捕获暂存，遍历链走；非空即停，空则抛出**。

---

> [!tip] 相关笔记
> - 前端控制器主流程详见 [[六、SpringMVC的组件原理剖析]]。
> - 拦截器与异常顺序详见 [[四、SpringMVC的拦截器]]。

---
