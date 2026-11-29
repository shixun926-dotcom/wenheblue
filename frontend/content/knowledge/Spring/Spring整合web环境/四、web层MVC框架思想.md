## 目录

- [[#一、MVC 三大组成部分]]
- [[#二、传统 JavaWeb 技术栈]]
- [[#三、传统 JavaWeb 的 MVC 图解]]
    - [[#1. 整体架构图]]
    - [[#2. 请求处理时序图]]
    - [[#3. 分层调用关系]]
- [[#四、各组件职责详解]]
- [[#五、典型代码示例]]
- [[#六、MVC 的优点]]
- [[#七、传统 MVC 的不足（引出 SpringMVC）]]
- [[#八、核心要点总结]]

---

## 一、MVC 三大组成部分

| 部分 | 全称 | 职责 | 传统 JavaWeb 技术 |
|---|---|---|---|
| **M** | Model（模型） | 数据模型 + 业务逻辑 | JavaBean、Service、Dao |
| **V** | View（视图） | 展示数据、渲染页面 | JSP、HTML、EL、JSTL |
| **C** | Controller（控制器） | 接收请求、调度流程、控制跳转 | Servlet |

> 核心思想：**职责分离**——控制器管"调度"，模型管"业务与数据"，视图管"展示"。

## 二、传统 JavaWeb 技术栈

| 层次 | 组件 | 作用 |
|---|---|---|
| 控制层 | **Servlet** | 接收请求、封装参数、调用 Service、选择视图 |
| 业务层 | **Service** | 业务逻辑、事务控制 |
| 持久层 | **Dao**（JDBC） | 数据访问、SQL 执行 |
| 视图层 | **JSP** | 从域中取数据、渲染 HTML |
| 配置 | **web.xml** | 配置 Servlet / Filter / Listener |
| 容器 | **Tomcat** | 管理 Servlet 生命周期、处理 HTTP |

## 三、传统 JavaWeb 的 MVC 图解

### 1. 整体架构图

```text
                    ┌─────────────────────────────────────┐
                    │           浏览器 / 用户               │
                    └────────────────┬────────────────────┘
                                     │ ① 发起 HTTP 请求
                                     ▼
        ┌───────────────────────────────────────────────────────────┐
        │                     Web 容器（Tomcat）                      │
        │                                                             │
        │   ┌───────────────────┐                                     │
        │   │  C：Controller     │  ② 接收请求、封装参数、调用 Service  │
        │   │    （Servlet）     │                                     │
        │   └─────────┬─────────┘                                     │
        │             │ ③ 调用业务                                     │
        │             ▼                                               │
        │   ┌───────────────────┐                                     │
        │   │  M：Service        │  业务逻辑（事务、校验、组合）        │
        │   └─────────┬─────────┘                                     │
        │             │ ④ 调用持久层                                  │
        │             ▼                                               │
        │   ┌───────────────────┐                                     │
        │   │  M：Dao            │  数据访问（JDBC）                    │
        │   └─────────┬─────────┘                                     │
        └─────────────┼───────────────────────────────────────────────┘
                      │ ⑤ 读写
                      ▼
                  ┌────────┐
                  │ 数据库  │
                  └────────┘

      ⑥ 结果数据存入 request / session 域
      ⑦ 转发到 JSP（View）渲染 HTML
      ⑧ 响应 HTML 返回浏览器
```

### 2. 请求处理时序图

```text
浏览器      Servlet(C)    Service(M)    Dao(M)      JSP(V)       DB
  │            │            │             │            │            │
  │─①请求─────▶│            │             │            │            │
  │            │─②调用─────▶│             │            │            │
  │            │            │─③调用──────▶│            │            │
  │            │            │             │─④SQL──────▶│            │
  │            │            │             │◀──结果─────│            │
  │            │            │◀──数据──────│            │            │
  │            │◀──结果─────│             │            │            │
  │            │─⑤存入 request 域────────────────────▶│            │
  │            │─⑥转发═══════════════════════════════▶│            │
  │            │            │             │            │─⑦渲染      │
  │◀─⑧HTML 响应════════════════════════════════════════│            │
  │            │            │             │            │            │
```

### 3. 分层调用关系

```text
Controller（Servlet）
    │  依赖
    ▼
Service（业务）  ←── 事务控制
    │  依赖
    ▼
Dao（持久）
    │  JDBC
    ▼
数据库

View（JSP） 从 request / session 域取数据渲染
```

## 四、各组件职责详解

| 组件 | 输入 | 处理 | 输出 |
|---|---|---|---|
| Servlet（C） | HTTP 请求参数 | 封装参数、调用 Service、存数据到域、选择视图 | 转发 / 重定向 |
| Service（M） | 业务参数 | 业务逻辑、事务、调用 Dao | 业务结果 |
| Dao（M） | 查询条件 | 执行 SQL、映射结果 | JavaBean / 集合 |
| JSP（V） | 域中数据 | EL / JSTL 取数、渲染 | HTML 页面 |

## 五、典型代码示例

**Controller（Servlet）**

```java
@WebServlet("/user/list")
public class UserListServlet extends HttpServlet {

    private UserService userService;

    @Override
    public void init() {
        // 从 Spring 容器获取 Service（Spring 整合 Web 后）
        ApplicationContext ctx = WebApplicationContextUtils
                .getWebApplicationContext(getServletContext());
        userService = ctx.getBean(UserService.class);
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        // ② 调用 Service
        List<User> users = userService.findAll();
        // ⑥ 存入 request 域
        req.setAttribute("users", users);
        // ⑦ 转发到 JSP 渲染
        req.getRequestDispatcher("/WEB-INF/jsp/userList.jsp").forward(req, resp);
    }
}
```

**Service（M）**

```java
public class UserServiceImpl implements UserService {
    private UserDao userDao;   // 由 Spring 注入
    public List<User> findAll() {
        return userDao.selectAll();
    }
}
```

**View（JSP）**

```jsp
<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<table>
    <c:forEach items="${users}" var="user">
        <tr><td>${user.id}</td><td>${user.name}</td></tr>
    </c:forEach>
</table>
```

## 六、MVC 的优点

- **职责分离**：控制、业务、视图各司其职，结构清晰；
- **可维护性高**：修改某一层不影响其他层；
- **可复用**：Service / Dao 可被多个 Controller 复用；
- **利于协作**：前后端、业务与视图可并行开发。

## 七、传统 MVC 的不足（引出 SpringMVC）

| 问题 | 说明 |
|---|---|
| 控制层冗杂 | 每个请求都要写一个 Servlet，代码重复 |
| 参数处理繁琐 | 手动 `request.getParameter` 封装、类型转换 |
| 视图选择分散 | 转发 / 重定向逻辑散落在各 Servlet |
| 配置繁琐 | web.xml 中大量 `<servlet>` / `<servlet-mapping>` |
| 耦合度高 | Servlet 与具体业务、视图强耦合 |

> **演进方向**：引入**前端控制器模式**——用一个统一的 Servlet（`DispatcherServlet`）接管所有请求，再分发到各个处理器，这就是 **SpringMVC** 的核心思想。

## 八、核心要点总结

- MVC = **Model（Service + Dao）+ View（JSP）+ Controller（Servlet）**；
- 传统 JavaWeb 用 **Servlet 充当控制器、JSP 充当视图、JavaBean + Service + Dao 充当模型**；
- 流程：请求 → Servlet 调度 → Service → Dao → 数据库 → 数据回填域 → JSP 渲染 → 响应；
- 传统方式存在控制层冗杂、配置繁琐等问题，由此演进出了 **SpringMVC（前端控制器 DispatcherServlet）**。

---
