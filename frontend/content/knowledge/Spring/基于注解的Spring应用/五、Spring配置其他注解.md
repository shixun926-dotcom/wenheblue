## 目录

- [[#一、@Primary —— 优先注入]]
    - [[#1.1 作用]]
    - [[#1.2 使用场景]]
    - [[#1.3 代码示例]]
    - [[#1.4 与 @Qualifier 的优先级]]
- [[#二、@Profile —— 环境隔离]]
    - [[#2.1 作用]]
    - [[#2.2 使用场景]]
    - [[#2.3 代码示例]]
    - [[#2.4 激活 Profile 的方式]]
    - [[#2.5 表达式支持]]
    - [[#2.6 底层原理（扩展）]]
- [[#三、@Primary 与 @Profile 对比]]
- [[#四、整体结构小结]]
- [[#五、面试速记]]

---

> [!info] 概述
> 除了基本 Bean 注解、依赖注入注解、配置类注解之外，Spring 还提供了若干**扩展注解**，用于更灵活地控制 Bean 的装配与环境适配。
> 本章重点介绍 **`@Primary`（优先注入）** 与 **`@Profile`（环境隔离）**。

---

## 一、@Primary —— 优先注入

### 1.1 作用

- 标注在 **Bean 上**（`@Component` / `@Bean` 方法均可）。
- 当容器中存在**多个同类型 Bean** 时，Spring 会**优先注入被 `@Primary` 标注的那个**。
- 解决"同类型多实例"的**全局默认首选**问题。

### 1.2 使用场景

- 一个接口有多个实现类，但希望默认注入某一个。
- 例如：多个数据源、多个 `UserDao` 实现、主从库选择等。

### 1.3 代码示例

```java
public interface UserDao {
    void save();
}

@Repository
@Primary                       // ← 标记为首选
public class UserDaoImpl implements UserDao {
    @Override
    public void save() { System.out.println("primary..."); }
}

@Repository
public class UserDaoImpl2 implements UserDao {
    @Override
    public void save() { System.out.println("secondary..."); }
}
```

```java
@Service
public class UserService {

    @Autowired
    private UserDao userDao;   // 自动注入 UserDaoImpl（@Primary）
}
```

**用在 `@Bean` 方法上：**

```java
@Configuration
public class DataSourceConfig {

    @Bean
    @Primary                   // 多个 DataSource 时优先选它
    public DataSource primaryDataSource() {
        return new DruidDataSource();
    }

    @Bean
    public DataSource secondaryDataSource() {
        return new DruidDataSource();
    }
}
```

### 1.4 与 @Qualifier 的优先级

当两者同时存在时，**`@Qualifier` 优先级更高**（局部指定 > 全局默认）：

```
@Qualifier（注入点指定）  >  @Primary（Bean 级全局）  >  字段名匹配 beanName
```

```java
@Autowired
@Qualifier("userDaoImpl2")     // 即使 UserDaoImpl 是 @Primary，这里仍注入 impl2
private UserDao userDao;
```

| 注解 | 粒度 | 作用范围 |
| --- | --- | --- |
| `@Primary` | Bean 级 | **全局**默认首选 |
| `@Qualifier` | 注入点 | **局部**精确指定 |

> [!tip] 记忆
> **`@Primary` 设默认，`@Qualifier` 做特例；特例优先。**

---

## 二、@Profile —— 环境隔离

### 2.1 作用

- 标注在 **`@Component` 类**或 **`@Bean` 方法**上。
- 用于**根据不同的环境（Profile）激活不同的 Bean / 配置**。
- 只有**激活了对应 Profile** 时，被标注的 Bean 才会被注册到容器。

### 2.2 使用场景

- **开发 / 测试 / 生产**多环境配置切换。
- 不同环境使用不同的数据源、缓存、日志等。

### 2.3 代码示例

**① 标注在配置类：**

```java
@Configuration
@Profile("dev")                // 只有激活 dev 时才加载
public class DevConfig {

    @Bean
    public DataSource devDataSource() {
        DruidDataSource ds = new DruidDataSource();
        ds.setUrl("jdbc:mysql://localhost:3306/dev");
        return ds;
    }
}

@Configuration
@Profile("prod")               // 只有激活 prod 时才加载
public class ProdConfig {

    @Bean
    public DataSource prodDataSource() {
        DruidDataSource ds = new DruidDataSource();
        ds.setUrl("jdbc:mysql://prod-server:3306/prod");
        return ds;
    }
}
```

**② 标注在 Bean 方法：**

```java
@Configuration
public class AppConfig {

    @Bean
    @Profile("dev")
    public Cache devCache() {
        return new LocalCache();
    }

    @Bean
    @Profile("prod")
    public Cache redisCache() {
        return new RedisCache();
    }
}
```

### 2.4 激活 Profile 的方式

| 方式 | 写法 | 场景 |
| --- | --- | --- |
| 配置文件 | `spring.profiles.active=dev` | 最常用（Spring Boot） |
| 启动参数 | `-Dspring.profiles.active=dev` | JVM 参数 |
| 代码方式 | `ctx.getEnvironment().setActiveProfiles("dev")` | 编程式 |
| 测试注解 | `@ActiveProfiles("dev")` | 单元测试 |

```properties
# application.properties
spring.profiles.active=dev
```

```java
// 代码方式激活
AnnotationConfigApplicationContext ctx =
        new AnnotationConfigApplicationContext();
ctx.getEnvironment().setActiveProfiles("dev");
ctx.register(AppConfig.class);
ctx.refresh();
```

> [!note] 关于默认 Profile
> - 若**未激活任何 Profile**，则 **`default`** Profile 生效。
> - `@Profile("default")` 的 Bean 在无激活 Profile 时才会加载。

### 2.5 表达式支持

`@Profile` 支持逻辑表达式，可实现更精细的控制：

| 表达式 | 含义 |
| --- | --- |
| `@Profile("dev")` | 激活 dev 时 |
| `@Profile("!dev")` | **未**激活 dev 时 |
| `@Profile("dev & mysql")` | dev **且** mysql 时 |
| `@Profile("dev \| prod")` | dev **或** prod 时 |

```java
@Component
@Profile("dev & mysql")
public class DevMysqlConfig { }
```

> [!warning] 常见坑
> - 一个配置类被 `@Profile` 排除后，其**内部所有 `@Bean` 都不会注册**。
> - `@Profile` 的表达式在**较新版本**才支持 `&`、`|`、`!`，老版本慎用。

### 2.6 底层原理（扩展）

- `@Profile` 的底层是 **`@Conditional(ProfileCondition.class)`**。
- Spring 的 `@Conditional` 是"条件装配"的通用机制，`@Profile` 只是它的一个具体实现。

```java
@Target({ElementType.TYPE, ElementType.METHOD})
@Conditional(ProfileCondition.class)   // ← 本质
public @interface Profile {
    String[] value();
}
```

- 常见的 `@Conditional` 家族：

| 注解 | 作用 |
| --- | --- |
| `@Conditional` | 通用条件装配 |
| `@Profile` | 按环境激活 |
| `@ConditionalOnProperty` | 按配置项条件（Spring Boot） |
| `@ConditionalOnClass` | 类存在时生效（Spring Boot） |

---

## 三、@Primary 与 @Profile 对比

| 对比项 | `@Primary` | `@Profile` |
| --- | --- | --- |
| 解决问题 | **同类型多 Bean，选哪个默认** | **不同环境，用哪套 Bean** |
| 作用位置 | `@Component` / `@Bean` | `@Component` / `@Bean` |
| 是否影响注册 | 不影响，都注册 | **影响注册，不匹配不注册** |
| 是否需激活 | 不需要 | **需要激活 Profile** |
| 底层机制 | 自动装配时的优先级判断 | `@Conditional(ProfileCondition)` |

- 一句话区分：**`@Primary` 是"多个都注册，默认选我"；`@Profile` 是"环境不对，干脆不注册我"。**

---

## 四、整体结构小结

```
Spring 扩展注解
   │
   ├─ @Primary   多实例 → 标记默认首选
   │       └─ 优先级：@Qualifier > @Primary > 字段名
   │
   └─ @Profile   多环境 → 按环境激活
           ├─ 激活方式：配置文件 / 启动参数 / 代码 / @ActiveProfiles
           ├─ 表达式：! 、& 、|
           └─ 底层：@Conditional(ProfileCondition)
```

---

## 五、面试速记

- **`@Primary`**：同类型多 Bean 时，标记**优先注入**的 Bean，粒度是**全局默认**。
- **`@Qualifier` > `@Primary` > 字段名**：注入点指定优先级最高。
- **`@Profile`**：按**环境（Profile）** 决定 Bean 是否注册，标注在类或方法上。
- 激活方式：**`spring.profiles.active` 配置项 / 启动参数 / `setActiveProfiles()` / `@ActiveProfiles`**。
- 未激活任何 Profile 时，**`default`** 生效。
- `@Profile` 底层是 **`@Conditional(ProfileCondition.class)`**，属于"条件装配"机制。