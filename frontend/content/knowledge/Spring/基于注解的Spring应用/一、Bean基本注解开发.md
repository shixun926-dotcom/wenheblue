## 目录

- [[#一、XML 与注解对比]]
- [[#二、注解开发入门三步曲]]
    - [[#Step 1：开启注解扫描]]
    - [[#Step 2：使用 @Component 标注类]]
    - [[#Step 3：获取 Bean]]
- [[#三、基本 Bean 注解：@Component]]
    - [[#3.1 作用]]
    - [[#3.2 语法]]
    - [[#3.3 与 XML 的等价关系]]
- [[#四、@Component 的三个衍生注解]]
- [[#五、作用范围等常用注解]]
    - [[#5.1 @Scope —— 作用范围]]
    - [[#5.2 @Lazy —— 懒加载]]
    - [[#5.3 生命周期方法注解]]
    - [[#5.4 @Value —— 属性注入]]
    - [[#5.5 @Autowired / @Qualifier —— 依赖注入]]
- [[#六、注解开发配置小结]]
- [[#七、面试速记]]

---

> [!info] 概述
> Spring 除了使用 XML 文件进行配置之外，还可以使用**注解方式**进行配置。
> 注解方式**配置简洁、类型安全、开发效率高**，已逐渐成为 XML 的替代方式。

## 一、XML 与注解对比

| 对比项 | XML 配置 | 注解配置 |
| --- | --- | --- |
| 配置位置 | 外部配置文件 | 直接写在类上 |
| 简洁性 | 冗长，配置量大 | 简洁，一目了然 |
| 类型安全 | 弱（字符串） | 强（编译期检查） |
| 与代码耦合 | 解耦 | 有耦合 |
| 适用场景 | 第三方类、需频繁改动 | 自己写的类 |
| 主流程度 | 逐渐被替代 | ✅ 主流 |

- 记忆口诀：**自己写的类用注解，第三方的类用 XML / 配置类**。

---

## 二、注解开发入门三步曲

### Step 1：开启注解扫描

- **XML 方式**：使用 `context:component-scan`

```xml
<context:component-scan base-package="com.example"/>
```

- **注解方式**：使用 `@ComponentScan`

```java
@Configuration
@ComponentScan("com.example")
public class SpringConfig {
}
```

### Step 2：使用 @Component 标注类

```java
@Component
public class UserService {
    public void save() {
        System.out.println("save...");
    }
}
```

### Step 3：获取 Bean

```java
ApplicationContext ctx =
        new AnnotationConfigApplicationContext(SpringConfig.class);
UserService userService = ctx.getBean(UserService.class);
userService.save();
```

> [!tip] 核心区别
> - XML：`new ClassPathXmlApplicationContext("applicationContext.xml")`
> - 注解：`new AnnotationConfigApplicationContext(SpringConfig.class)`

---

## 三、基本 Bean 注解：@Component

### 3.1 作用

- 将普通 Java 类纳入 Spring 容器管理，等价于 XML 中的 `<bean>` 标签。
- 被标注的类会成为 Spring 容器中的一个 Bean。

### 3.2 语法

```java
@Component
@Component("userService")        // 指定 bean 名称
@Component(value = "userService")
```

| 写法 | beanName（默认） | 说明 |
| --- | --- | --- |
| `@Component` | 类名首字母小写（`userService`） | 默认规则 |
| `@Component("myName")` | `myName` | 手动指定 |

> [!note] Bean 名称规则
> 默认情况下，beanName = **类名首字母小写**。
> - `UserService` → `userService`
> - `XMLParser` → `XMLParser`（**前两个字母都大写时保持原样**）

### 3.3 与 XML 的等价关系

```xml
<bean id="userService" class="com.example.UserService"/>
```

```java
@Component("userService")
public class UserService { }
```

---

## 四、@Component 的三个衍生注解

Spring 为了更清晰的**语义分层**，提供了三个 `@Component` 的衍生注解，功能上完全等价：

| 注解 | 语义 | 一般用在 |
| --- | --- | --- |
| `@Controller` | 控制层 | Web 层的 Controller |
| `@Service` | 业务层 | Service 业务逻辑 |
| `@Repository` | 数据层 | DAO / Mapper |

```java
@Controller
public class UserController { }

@Service
public class UserService { }

@Repository
public class UserDao { }
```

> [!tip] 三者的区别
> - **功能上完全等价**，都是 `@Component` 的衍生注解，都能注册 Bean。
> - 区别只在**语义**与**可读性**，方便分层管理。
> - `@Repository` 在整合 MyBatis 时，异常会被包装为 `DataAccessException`（额外能力）。

- 记忆：**Controller 管请求、Service 管业务、Repository 管数据，本质都是 Component**。

---

## 五、作用范围等常用注解

### 5.1 @Scope —— 作用范围

| 取值 | 含义 | 说明 |
| --- | --- | --- |
| `singleton` | 单例（默认） | 容器中只有一个实例 |
| `prototype` | 多例 | 每次获取都创建新对象 |
| `request` | 请求范围 | Web 环境，每个请求一个实例 |
| `session` | 会话范围 | Web 环境，每个会话一个实例 |
| `application` | 应用范围 | Web 环境，一个应用一个实例 |

```java
@Component
@Scope("prototype")
public class UserService { }
```

### 5.2 @Lazy —— 懒加载

- 默认单例 Bean 在**容器启动时**就创建。
- 加上 `@Lazy` 后，**首次使用（getBean）时**才创建。

```java
@Component
@Lazy
public class UserService { }
```

### 5.3 生命周期方法注解

| 注解 | 对应 XML | 时机 |
| --- | --- | --- |
| `@PostConstruct` | `init-method` | 初始化方法（属性填充后） |
| `@PreDestroy` | `destroy-method` | 销毁方法（容器关闭前） |

```java
@Component
public class UserService {

    @PostConstruct
    public void init() {
        System.out.println("初始化...");
    }

    @PreDestroy
    public void destroy() {
        System.out.println("销毁...");
    }
}
```

### 5.4 @Value —— 属性注入

```java
@Component
public class UserService {

    @Value("张三")
    private String name;

    @Value("${jdbc.url}")   // 读取配置文件
    private String url;
}
```

### 5.5 @Autowired / @Qualifier —— 依赖注入

```java
@Service
public class UserService {

    @Autowired                  // 按类型注入
    private UserDao userDao;

    @Autowired
    @Qualifier("userDaoImpl")   // 按名称注入（多个同类型 Bean 时）
    private UserDao userDao2;
}
```

| 注解 | 作用 |
| --- | --- |
| `@Autowired` | 默认**按类型**注入，配合 `@Qualifier` 可按名称 |
| `@Qualifier` | 指定要注入的 Bean 名称 |
| `@Resource` | JDK 注解，默认**按名称**注入 |
| `@Primary` | 多个同类型 Bean 时，标记优先注入者 |

---

## 六、注解开发配置小结

```
@ComponentScan 扫描指定包
        │
        ▼
@Component（及派生注解）标注的类
        │
        ▼
被扫描 → 注册为 BeanDefinition
        │
        ▼
按 Bean 生命周期实例化（见 Bean 生命周期）
        │
        ▼
可通过 @Scope / @Lazy / @Value / @Autowired 等配置行为
```

| 功能 | XML | 注解 |
| --- | --- | --- |
| 注册 Bean | `<bean>` | `@Component` 及派生 |
| 组件扫描 | `<context:component-scan>` | `@ComponentScan` |
| 作用范围 | `scope="prototype"` | `@Scope("prototype")` |
| 懒加载 | `lazy-init="true"` | `@Lazy` |
| 初始化方法 | `init-method` | `@PostConstruct` |
| 销毁方法 | `destroy-method` | `@PreDestroy` |
| 属性注入 | `<property>` | `@Value` / `@Autowired` |

---

## 七、面试速记

- 注解方式已成为主流，`@Component` 等价于 XML 的 `<bean>`。
- `@Component` 三大衍生注解：**`@Controller`（控制）、`@Service`（业务）、`@Repository`（数据）**，功能等价、仅语义不同。
- 默认 beanName 为**类名首字母小写**；前两个字母都大写时保持原样。
- `@Scope` 常用取值：**singleton（默认）、prototype**。
- 生命周期：**`@PostConstruct` 对应 init-method，`@PreDestroy` 对应 destroy-method**。
- 依赖注入：**`@Autowired` 按类型，配合 `@Qualifier` 按名称；`@Resource` 按名称**。

