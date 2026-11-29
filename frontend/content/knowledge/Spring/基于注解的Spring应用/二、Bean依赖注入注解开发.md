## 目录

- [[#一、属性注入注解速查]]
- [[#二、@Value —— 简单类型注入]]
    - [[#2.1 作用]]
    - [[#2.2 代码示例]]
    - [[#2.3 配合 @PropertySource 读配置]]
- [[#三、@Autowired —— 按类型注入（核心）]]
    - [[#3.1 作用]]
    - [[#3.2 可作用的位置]]
    - [[#3.3 required 属性]]
    - [[#3.4 当存在多个同类型 Bean 时]]
- [[#四、@Qualifier —— 按名称指定]]
- [[#五、@Primary —— 优先注入]]
- [[#六、@Resource —— 按名称注入（JDK 提供）]]
    - [[#6.1 作用]]
    - [[#6.2 语法与属性]]
    - [[#6.3 注入规则]]
- [[#七、@Autowired vs @Resource 对比（高频面试）]]
- [[#八、三种依赖注入方式]]
- [[#九、注入流程小结]]
- [[#十、面试速记]]

---

> [!info] 概述
> Bean 的**依赖注入注解**用于完成 Bean 之间的依赖装配与简单属性赋值。
> 核心注解：**`@Autowired`、`@Qualifier`、`@Resource`、`@Value`、`@Primary`**。

## 一、属性注入注解速查

| 注解 | 提供方 | 注入方式 | 主要用途 |
| --- | --- | --- | --- |
| `@Value` | Spring | 直接赋值 / SpEL / 读配置 | 注入**简单类型**（String、基本类型） |
| `@Autowired` | Spring | **按类型**（byType） | 注入**对象 Bean** |
| `@Qualifier` | Spring | **按名称**（byName） | 配合 `@Autowired` 指定 Bean |
| `@Primary` | Spring | — | 多个同类型 Bean 时**优先注入** |
| `@Resource` | JDK（JSR-250） | **按名称**（byName） | 注入对象 Bean，无 Spring 依赖 |
| `@PropertySource` | Spring | — | 加载 properties 配置文件 |

> [!tip] 一句话区分
> - **普通值用 `@Value`，对象用 `@Autowired` / `@Resource`。**
> - **`@Autowired` 先按类型，`@Resource` 先按名称。**

---

## 二、@Value —— 简单类型注入

### 2.1 作用

- 用于注入 **基本数据类型、String** 等简单类型。
- 支持三种写法：

| 写法 | 示例 | 说明 |
| --- | --- | --- |
| 直接赋值 | `@Value("张三")` | 字面量 |
| SpEL 表达式 | `@Value("#{10+20}")` | 支持运算、调用方法等 |
| 读取配置文件 | `@Value("${jdbc.url}")` | 从 Environment 读取 |

### 2.2 代码示例

```java
@Component
public class JdbcConfig {

    @Value("com.mysql.cj.jdbc.Driver")
    private String driver;

    @Value("#{100*2}")
    private int maxPoolSize;

    @Value("${jdbc.url}")
    private String url;
}
```

### 2.3 配合 @PropertySource 读配置

```java
@Configuration
@ComponentScan("com.example")
@PropertySource("classpath:jdbc.properties")
public class SpringConfig {
}
```

```properties
# jdbc.properties
jdbc.url=jdbc:mysql://localhost:3306/test
jdbc.username=root
```

> [!note] 常见细节
> - `@Value` 可作用在**字段、方法、方法参数、构造参数**上。
> - `${}` 读配置，`#{}` 是 SpEL，**两者不要混淆**。
> - 读取失败（key 不存在）时，若不设置默认值会抛异常，可写 `@Value("${key:default}")`。

---

## 三、@Autowired —— 按类型注入（核心）

### 3.1 作用

- Spring 提供，用于**自动装配 Bean 对象**。
- **默认按类型（byType）** 查找，找到唯一匹配的 Bean 即注入。

### 3.2 可作用的位置

| 位置 | 示例 | 说明 |
| --- | --- | --- |
| 字段 | `@Autowired private UserDao dao;` | 最常用 |
| 构造方法 | `@Autowired public Xxx(UserDao dao){}` | **Spring 官方推荐** |
| setter 方法 | `@Autowired public void setDao(...)` | 可选 |
| 普通方法 | `@Autowired public void init(...)` | 会自动调用 |
| 方法参数 | `public void f(@Autowired UserDao dao)` | 参数级注入 |

### 3.3 required 属性

```java
@Autowired(required = false)   // 找不到匹配 Bean 时不报错，注入 null
private UserDao userDao;
```

| 取值 | 含义 |
| --- | --- |
| `true`（默认） | 找不到匹配 Bean 报错 |
| `false` | 找不到匹配 Bean 时注入 `null` |

### 3.4 当存在多个同类型 Bean 时

Spring 提供三种方式解决冲突，优先级从高到低：

```
@Qualifier 指定名称  >  @Primary 标记优先  >  字段名匹配 beanName
```

```java
@Autowired
@Qualifier("userDaoImpl")   // ① 明确指定名称
private UserDao userDao;
```

---

## 四、@Qualifier —— 按名称指定

- 必须**配合 `@Autowired` 使用**，不能单独使用。
- 用于在多个同类型 Bean 中，指定注入哪一个（按 beanName）。

```java
@Service
public class UserService {

    @Autowired
    @Qualifier("userDaoImpl")
    private UserDao userDao;
}
```

> [!warning] 常见误区
> - `@Qualifier` 单独使用**无效**，必须搭配 `@Autowired`。
> - 它解决的是"**同类型多实例**"的歧义问题。

---

## 五、@Primary —— 优先注入

- 标注在某个 Bean 上，表示当存在多个同类型 Bean 时，**优先注入该 Bean**。
- 是"全局默认"的解决方案，而 `@Qualifier` 是"局部指定"。

```java
@Repository
@Primary                    // 多个 UserDao 实现时，默认选它
public class UserDaoImpl implements UserDao { }

@Repository
public class UserDaoImpl2 implements UserDao { }
```

```java
@Autowired
private UserDao userDao;    // 自动注入 UserDaoImpl（@Primary）
```

| 方案 | 粒度 | 使用场景 |
| --- | --- | --- |
| `@Qualifier` | 局部（注入点） | 精确指定某一次注入 |
| `@Primary` | 全局（Bean 级） | 设定默认首选 |

---

## 六、@Resource —— 按名称注入（JDK 提供）

### 6.1 作用

- JDK 标准注解（JSR-250），不依赖 Spring 特有 API。
- **默认按名称（byName）** 注入，可视为"先名字、后类型"。

### 6.2 语法与属性

```java
@Resource                       // 按字段名匹配 beanName
private UserDao userDao;

@Resource(name = "userDaoImpl") // 按指定名称注入
private UserDao userDao;

@Resource(type = UserDaoImpl.class)  // 按类型注入
private UserDao userDao;
```

| 属性 | 含义 |
| --- | --- |
| `name` | 按 beanName 注入 |
| `type` | 按类型注入 |
| 都不写 | 按字段名 → 找不到再按类型 |

### 6.3 注入规则

```
@Resource
   │
   ├─ 指定了 name → 按名称注入
   │
   ├─ 指定了 type → 按类型注入
   │
   └─ 都没指定 → 先按字段名匹配，失败再按类型
```

---

## 七、@Autowired vs @Resource 对比（高频面试）

| 对比项 | `@Autowired` | `@Resource` |
| --- | --- | --- |
| 提供方 | Spring | JDK（JSR-250） |
| 默认注入方式 | **按类型（byType）** | **按名称（byName）** |
| 是否有 required | 有（默认 true） | 无 |
| 配合注解 | `@Qualifier` | `name` 属性 |
| 作用位置 | 字段、方法、构造器、参数 | **仅字段、setter** |
| 耦合性 | 依赖 Spring | 更标准，耦合低 |

> [!tip] 选择建议
> - 项目用 Spring 全家桶 → 用 `@Autowired`（功能更强、支持构造器注入）。
> - 想要降低框架耦合 / 标准兼容 → 用 `@Resource`。

---

## 八、三种依赖注入方式

| 方式 | 写法 | 优点 | 缺点 |
| --- | --- | --- | --- |
| 字段注入 | 直接标注字段 | 简洁 | 无法用 final、难测试、隐藏依赖 |
| setter 注入 | 标注 setter | 灵活、可选依赖 | 依赖可被随意修改 |
| **构造器注入** | 标注构造方法 | **不可变、依赖明确、易测试** | 参数多时较繁琐 |

```java
// ① 字段注入
@Autowired
private UserDao userDao;

// ② setter 注入
@Autowired
public void setUserDao(UserDao userDao) {
    this.userDao = userDao;
}

// ③ 构造器注入（Spring 官方推荐，单构造器时可省略 @Autowired）
private final UserDao userDao;
public UserService(UserDao userDao) {
    this.userDao = userDao;
}
```

> [!important] Spring 官方推荐
> **优先使用构造器注入**：可以保证依赖不可变（`final`）、避免循环依赖、便于单元测试。
> Spring 4.3 之后，如果**只有一个构造方法**，可以省略 `@Autowired`。

---

## 九、注入流程小结

```
Spring 容器
   │
   ├─ 简单类型 → @Value（字面量 / SpEL / ${配置}）
   │
   └─ 对象类型
        ├─ @Autowired → 按类型查找
        │       │
        │       ├─ 唯一匹配 → 直接注入
        │       ├─ 多个匹配 → @Qualifier / @Primary / 字段名
        │       └─ 无匹配 → required 决定是否报错
        │
        └─ @Resource → 按名称查找（name → 字段名 → type）
```

---

## 十、面试速记

- 属性注入四大注解：**`@Value`（简单值）、`@Autowired`（按类型）、`@Qualifier`（按名称）、`@Resource`（按名称，JDK）**。
- `@Autowired` **默认按类型**，多实例时用 **`@Qualifier` 指定名称**或 **`@Primary` 标记优先**。
- `@Resource` **默认按名称**（先 name → 字段名 → 类型），是 JDK 标准注解。
- `@Value` 三种用法：**字面量、`#{}` SpEL、`${}` 读配置**，配合 `@PropertySource` 加载文件。
- 依赖注入三种方式：**字段、setter、构造器**，官方推荐 **构造器注入**。