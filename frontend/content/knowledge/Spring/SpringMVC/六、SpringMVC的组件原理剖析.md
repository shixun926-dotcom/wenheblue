## 目录

- [[#1. 前端控制器初始化]]
    - [[#1.1 DispatcherServlet 的继承体系]]
    - [[#1.2 初始化流程]]
    - [[#1.3 九大组件]]
- [[#2. 前端控制器执行主流程]]
    - [[#2.1 doDispatch 主流程]]
    - [[#2.2 主流程分步对照表]]
    - [[#2.3 HandlerExecutionChain（处理器执行链）]]
    - [[#2.4 HandlerAdapter（处理器适配器）]]
- [[#速查表]]
- [[#面试速记]]

---

> [!info] 本篇核心
> 围绕**前端控制器 `DispatcherServlet`** 的两大生命周期展开：
> - **初始化**：创建 SpringMVC 的 `ApplicationContext`，并注册**九大组件**。
> - **执行**：通过 `doDispatch` 主流程，借助 `HandlerExecutionChain` 与 `HandlerAdapter` 完成请求处理。

---

## 1. 前端控制器初始化

### 1.1 DispatcherServlet 的继承体系

```
HttpServlet
    ▲
HttpServletBean                // 读取 <init-param> 配置
    ▲
FrameworkServlet               // 创建并刷新 WebApplicationContext
    ▲
DispatcherServlet              // 初始化九大组件 + 处理请求
```

### 1.2 初始化流程

```
HttpServletBean#init()                       // 读取 web.xml 中的 <init-param>
    └─ FrameworkServlet#initServletBean()
         └─ FrameworkServlet#initWebApplicationContext()
              ├─ 创建 SpringMVC 的 WebApplicationContext
              ├─ 若有根容器（ContextLoaderListener 创建的），设为父容器
              ├─ configureAndRefreshWebApplicationContext()   // 刷新容器
              └─ onRefresh(wac)                               // 模板方法
                   └─ DispatcherServlet#onRefresh()
                        └─ DispatcherServlet#initStrategies(context)
                             └─ 初始化【九大组件】
```

> [!note] 两个容器的关系
> - **根容器（Root WebApplicationContext）**：由 `ContextLoaderListener` 创建，管理 Service、Dao、数据源等。
> - **SpringMVC 容器（Servlet WebApplicationContext）**：由 `DispatcherServlet` 创建，管理 Controller、视图解析器等，**将根容器设为父容器**，因此 Controller 可以注入 Service，反之不行。

### 1.3 九大组件

| 序号 | 组件 | 类型 | 作用 |
| --- | --- | --- | --- |
| 1 | `MultipartResolver` | 文件上传解析器 | 解析 `multipart` 请求，实现文件上传 |
| 2 | `LocaleResolver` | 区域解析器 | 国际化（i18n）区域识别 |
| 3 | `ThemeResolver` | 主题解析器 | 页面主题切换 |
| 4 | `HandlerMapping` | 处理器映射器 | 请求 URL → `Handler`（Controller 方法） |
| 5 | `HandlerAdapter` | 处理器适配器 | 调用 `Handler`，屏蔽其类型差异 |
| 6 | `HandlerExceptionResolver` | 异常解析器 | 统一处理控制器抛出的异常 |
| 7 | `RequestToViewNameTranslator` | 视图名翻译器 | 请求未返回视图名时，自动推导默认视图名 |
| 8 | `ViewResolver` | 视图解析器 | 逻辑视图名 → 物理视图（如 JSP、Thymeleaf） |
| 9 | `FlashMapManager` | FlashMap 管理器 | 重定向时跨请求传递参数 |

> [!tip] 记忆分组
> **三 Resolver 归国际化/主题/视图**，**Mapping / Adapter / Exception 管核心调度**，其余为辅助组件。实际高频使用：`HandlerMapping`、`HandlerAdapter`、`ViewResolver`、`HandlerExceptionResolver`。

---

## 2. 前端控制器执行主流程

### 2.1 doDispatch 主流程

```java
protected void doDispatch(HttpServletRequest request, HttpServletResponse response) throws Exception {
    HttpServletRequest processedRequest = request;
    HandlerExecutionChain mappedHandler = null;

    try {
        ModelAndView mv = null;

        // ① 获取处理器执行链（Handler + 拦截器）
        mappedHandler = getHandler(processedRequest);
        if (mappedHandler == null) {
            noHandlerFound(processedRequest, response);
            return;
        }

        // ② 获取处理器适配器
        HandlerAdapter ha = getHandlerAdapter(mappedHandler.getHandler());

        // ③ 前置拦截：preHandle（返回 false 则中断）
        if (!mappedHandler.applyPreHandle(processedRequest, response)) {
            return;
        }

        // ④ 执行 Handler（调用 Controller 方法）
        mv = ha.handle(processedRequest, response, mappedHandler.getHandler());

        // ⑤ 后置拦截：postHandle
        mappedHandler.applyPostHandle(processedRequest, response, mv);

        // ⑥ 处理结果：视图渲染 / 异常处理
        processDispatchResult(processedRequest, response, mappedHandler, mv, dispatchException);
    } catch (Exception ex) {
        dispatchException = ex;
    } finally {
        // ⑦ 完成回调：afterCompletion
    }
}
```

### 2.2 主流程分步对照表

| 步骤 | 关键方法 | 说明 |
| --- | --- | --- |
| ① 找 Handler | `getHandler(request)` | 遍历所有 `HandlerMapping`，返回 `HandlerExecutionChain` |
| ② 找适配器 | `getHandlerAdapter(handler)` | 遍历所有 `HandlerAdapter`，找到 `supports()` 为 true 的 |
| ③ 前置拦截 | `applyPreHandle()` | 按顺序执行 `preHandle`，任一返回 false 即中断 |
| ④ 执行 | `ha.handle()` | 真正调用 Controller，返回 `ModelAndView` |
| ⑤ 后置拦截 | `applyPostHandle()` | 逆序执行 `postHandle` |
| ⑥ 结果处理 | `processDispatchResult()` | 渲染视图、处理异常、触发 `afterCompletion` |
| ⑦ 完成回调 | `triggerAfterCompletion()` | 逆序执行 `afterCompletion` |

### 2.3 HandlerExecutionChain（处理器执行链）

**持有内容**：

```java
public class HandlerExecutionChain {
    private final Object handler;                          // Controller 方法本身
    private List<HandlerInterceptor> interceptorList;      // 匹配到的拦截器
}
```

**三大回调方法**：

| 方法 | 作用 |
| --- | --- |
| `applyPreHandle()` | 正序执行所有 `preHandle`，任一为 false 则返回 false |
| `applyPostHandle()` | 逆序执行所有 `postHandle` |
| `triggerAfterCompletion()` | 逆序执行所有 `afterCompletion` |

> [!note] 为什么需要执行链
> 它把 **Handler** 与 **拦截器列表** 绑定在一起，使 `DispatcherServlet` 能按"前置 → 目标 → 后置 → 完成"的统一流程调度，是拦截器机制得以实现的载体。

### 2.4 HandlerAdapter（处理器适配器）

**为什么需要它**：
SpringMVC 支持多种 Handler 写法（注解式 `@Controller`、`HttpRequestHandler`、`Controller` 接口等），结构各异，无法统一调用，因此用**适配器模式**屏蔽差异。

**常见实现类**：

| 适配器 | 支持的 Handler 类型 |
| --- | --- |
| `RequestMappingHandlerAdapter` | `@RequestMapping` 注解方法（最常用） |
| `HttpRequestHandlerAdapter` | 实现 `HttpRequestHandler` 的类 |
| `SimpleControllerHandlerAdapter` | 实现 `Controller` 接口的类 |
| `SimpleServletHandlerAdapter` | `Servlet` |

**工作方式**：

```java
// 遍历所有适配器，用 supports() 判断是否支持该 Handler
HandlerAdapter ha = getHandlerAdapter(mappedHandler.getHandler());

// 由适配器负责真正调用 Handler，返回 ModelAndView
mv = ha.handle(processedRequest, response, mappedHandler.getHandler());
```

> [!important] 适配器的意义
> `DispatcherServlet` 无需关心 Handler 的具体类型，只面向 `HandlerAdapter` 编程（`supports()` + `handle()`），新增 Handler 类型时只需增加一个适配器，符合**开闭原则**。

---

## 速查表

| 主题 | 关键点 |
| --- | --- |
| 初始化创建什么容器 | SpringMVC 的 `WebApplicationContext`（父容器为根容器） |
| 初始化注册几个组件 | 九大组件，由 `initStrategies()` 完成 |
| 核心调度方法 | `DispatcherServlet#doDispatch` |
| 请求 → Handler | `getHandler()` → `HandlerExecutionChain` |
| Handler → 调用 | `getHandlerAdapter()` → `HandlerAdapter#handle()` |
| 执行链三大回调 | `applyPreHandle` / `applyPostHandle` / `triggerAfterCompletion` |
| 拦截器顺序 | `preHandle` 正序，`postHandle` / `afterCompletion` 逆序 |

---

## 面试速记

- **DispatcherServlet 初始化做了两件事**：①创建 SpringMVC 的 `WebApplicationContext`（父容器为根容器）；②通过 `initStrategies()` 注册**九大组件**。
- **为什么要有两个容器**：根容器管 Service/Dao，SpringMVC 容器管 Controller，前者为后者父容器，实现分层解耦。
- **doDispatch 主流程**：`getHandler` → `getHandlerAdapter` → `applyPreHandle` → `handle` → `applyPostHandle` → `processDispatchResult`。
- **HandlerExecutionChain 是什么**：Handler + 拦截器列表，承载拦截器的三个阶段回调。
- **HandlerAdapter 的作用**：用适配器模式统一调用各类 Handler，`supports()` 判断、`handle()` 执行，符合开闭原则。
- **九大组件口诀**：上传、区域、主题、映射、适配、异常、视图名、视图、Flash。
- **记忆口诀**：**initStrategies 注册九件套，doDispatch 走完六步调**。

---

> [!tip] 相关笔记
> - 拦截器执行顺序与原理详见 [[四、SpringMVC的拦截器]]。
> - 全注解开发详见 [[五、SpringMVC的全注解开发]]。

---

