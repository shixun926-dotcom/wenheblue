## 目录

- [[#一、为什么非自定义 Bean 不能用 @Component]]
- [[#二、@Bean 基本用法]]
    - [[#2.1 语法]]
    - [[#2.2 beanName 规则]]
- [[#三、@Bean 与 @Component 对比]]
- [[#四、@Configuration 的作用（重要）]]
- [[#五、@Bean 工厂方法需要参数时的注入方式]]
    - [[#5.1 方式①：形参按类型自动注入]]
    - [[#5.2 方式②：@Qualifier 按名称注入]]
    - [[#5.3 方式③：@Value 注入简单值]]
    - [[#5.4 方式④：@Autowired 参数级注入]]
- [[#六、典型示例集]]
    - [[#6.1 Druid 数据源]]
    - [[#6.2 MyBatis 的 SqlSessionFactory]]
    - [[#6.3 Date 对象]]
    - [[#6.4 Connection 对象]]
- [[#七、整体流程小结]]
- [[#八、面试速记]]

---

> [!info] 概述
> **非自定义 Bean（第三方框架 / JDK 提供的类）不能像自定义 Bean 一样使用 `@Component` 进行管理**。
> 因为无法修改第三方类的源码来添加注解，所以非自定义 Bean 要通过**工厂方式**进行实例化——**使用 `@Bean` 标注方法即可**。

## 一、为什么非自定义 Bean 不能用 @Component

| 类型 | 能否加 @Component | 原因 |
| --- | --- | --- |
| 自定义 Bean（自己写的类） | ✅ 可以 | 源码在自己手里，能加注解 |
| 非自定义 Bean（第三方类） | ❌ 不能 | 如 `DruidDataSource`、`SqlSessionFactory`，源码无法修改 |

- 解决思路：用 **`@Bean` 工厂方法**，在方法内手动 `new` 出对象，交给 Spring 管理。
- 等价关系：`@Bean` 方法 ≈ XML 中的 `<bean>` 标签 + 工厂方法。

---

## 二、@Bean 基本用法

### 2.1 语法

```java
@Configuration
public class DataSourceConfig {

    @Bean                    // beanName 默认为方法名 dataSource
    public DataSource dataSource() {
        DruidDataSource ds = new DruidDataSource();
        ds.setUrl("jdbc:mysql://localhost:3306/test");
        return ds;
    }
}
```

- **作用位置**：方法上（`@Bean` 只能标注在方法上）。
- **方法返回值**：即为 Spring 容器中的 Bean 对象。
- **方法所在类**：必须是 `@Configuration` 或 `@Component` 标注的类。

### 2.2 beanName 规则

| 写法 | beanName | 说明 |
| --- | --- | --- |
| `@Bean` | **方法名**（`dataSource`） | 默认规则 |
| `@Bean("myDs")` | `myDs` | 手动指定 |
| `@Bean(name = "myDs")` | `myDs` | 同上 |
| `@Bean({"ds1", "ds2"})` | 多个别名 | 可指定多个名称 |

```java
@Bean("myDataSource")
public DataSource dataSource() { ... }
```

> [!note] 与 @Component 的 beanName 规则对比
> - `@Component`：默认 **类名首字母小写**。
> - `@Bean`：默认 **工厂方法名**。

---

## 三、@Bean 与 @Component 对比

| 对比项 | `@Component` | `@Bean` |
| --- | --- | --- |
| 作用位置 | 类上 | 方法上 |
| 适用对象 | **自定义类** | **非自定义类**（第三方） |
| beanName 默认 | 类名首字母小写 | 方法名 |
| 实例化方式 | 反射创建 | 方法内手动创建并返回 |
| 能否控制创建过程 | 否 | ✅ 可编写复杂逻辑 |
| 典型场景 | Service、Dao | DataSource、SqlSessionFactory |

- 记忆：**自己的类用 `@Component`，别人的类用 `@Bean`。**

---

## 四、@Configuration 的作用（重要）

`@Bean` 方法通常写在 `@Configuration` 类中，`@Configuration` 有两个模式：

| 模式 | 条件 | 特点 |
| --- | --- | --- |
| **Full 模式** | `@Configuration`（默认 `proxyBeanMethods=true`） | 被 CGLIB 代理，方法间调用返回**单例** |
| **Lite 模式** | `@Component` 或 `proxyBeanMethods=false` | 不代理，方法间调用会**重复创建对象** |

```java
@Configuration
public class AppConfig {

    @Bean
    public DataSource dataSource() {
        return new DruidDataSource();
    }

    @Bean
    public JdbcTemplate jdbcTemplate() {
        // Full 模式下，dataSource() 被代理，返回的是单例，不会重复创建
        return new JdbcTemplate(dataSource());
    }
}
```

> [!warning] 关键区别
> - **Full 模式**下 `dataSource()` 调用走代理，返回单例。
> - **Lite 模式**下 `dataSource()` 是普通方法调用，会**再 new 一个**，导致多实例问题。

---

## 五、@Bean 工厂方法需要参数时的注入方式

当 `@Bean` 方法需要参数时，Spring 会自动为方法参数注入值，主要有以下几种方式：

| 方式 | 说明 | 适用类型 |
| --- | --- | --- |
| ① 形参按类型自动注入 | 直接从容器按类型查找并注入 | 对象 Bean |
| ② `@Qualifier` 按名称注入 | 多个同类型时指定名称 | 对象 Bean |
| ③ `@Value` 注入简单值 | 注入字面量 / SpEL / 配置 | 简单类型 |
| ④ `@Autowired` 参数级注入 | 显式标注（可省略） | 对象 Bean |

### 5.1 方式①：形参按类型自动注入

- 直接在方法形参上声明需要的 Bean **类型**，Spring 会**按类型**从容器中查找并注入。
- 这是最常用的方式，参数上无需加任何注解。

```java
@Bean
public SqlSessionFactory sqlSessionFactory(DataSource dataSource) {
    SqlSessionFactoryBean factoryBean = new SqlSessionFactoryBean();
    factoryBean.setDataSource(dataSource);  // 自动注入的 dataSource
    return factoryBean.getObject();
}
```

### 5.2 方式②：@Qualifier 按名称注入

- 当容器中存在**多个同类型 Bean** 时，用 `@Qualifier` 指定要注入的 beanName。

```java
@Bean
public JdbcTemplate jdbcTemplate(@Qualifier("myDataSource") DataSource ds) {
    return new JdbcTemplate(ds);
}
```

### 5.3 方式③：@Value 注入简单值

- 方法参数为简单类型时，用 `@Value` 注入字面量、SpEL 或配置文件的值。

```java
@Bean
public DataSource dataSource(
        @Value("${jdbc.driver}") String driver,
        @Value("${jdbc.url}") String url,
        @Value("${jdbc.username}") String username,
        @Value("${jdbc.password}") String password) {

    DruidDataSource ds = new DruidDataSource();
    ds.setDriverClassName(driver);
    ds.setUrl(url);
    ds.setUsername(username);
    ds.setPassword(password);
    return ds;
}
```

### 5.4 方式④：@Autowired 参数级注入

- 在方法参数前加 `@Autowired`，效果与方式①类似（一般可省略）。
- 可用于更明确地表达"这是要注入的依赖"。

```java
@Bean
public JdbcTemplate jdbcTemplate(@Autowired DataSource dataSource) {
    return new JdbcTemplate(dataSource);
}
```

> [!tip] 参数注入顺序总结
> - **对象类型** → 优先 `@Qualifier` 按名称，否则按类型自动装配。
> - **简单类型** → 用 `@Value`。
> - **多实例歧义** → `@Qualifier` 或 `@Primary` 解决。

---

## 六、典型示例集

### 6.1 Druid 数据源

```java
@Configuration
@PropertySource("classpath:jdbc.properties")
public class DataSourceConfig {

    @Bean
    public DataSource dataSource(
            @Value("${jdbc.driver}") String driver,
            @Value("${jdbc.url}") String url,
            @Value("${jdbc.username}") String username,
            @Value("${jdbc.password}") String password) {
        DruidDataSource ds = new DruidDataSource();
        ds.setDriverClassName(driver);
        ds.setUrl(url);
        ds.setUsername(username);
        ds.setPassword(password);
        return ds;
    }
}
```

### 6.2 MyBatis 的 SqlSessionFactory

```java
@Bean
public SqlSessionFactory sqlSessionFactory(DataSource dataSource) throws Exception {
    SqlSessionFactoryBean factoryBean = new SqlSessionFactoryBean();
    factoryBean.setDataSource(dataSource);
    factoryBean.setTypeAliasesPackage("com.example.domain");
    return factoryBean.getObject();
}
```

### 6.3 Date 对象

```java
@Bean
public Date date() {
    return new Date();
}
```

### 6.4 Connection 对象

```java
@Bean
public Connection connection(DataSource dataSource) throws SQLException {
    return dataSource.getConnection();
}
```

---

## 七、整体流程小结

```
非自定义类（第三方 / JDK）
        │
        ▼
在 @Configuration 类中编写 @Bean 工厂方法
        │
        ▼
方法内手动 new 对象（可写复杂逻辑）
        │
        ▼
方法返回值 → 注册为 Bean（beanName 默认 = 方法名）
        │
        ├─ 方法无参 → 直接创建
        └─ 方法有参 → 按类型 / @Qualifier / @Value 注入
        │
        ▼
交给 Spring 容器管理（走标准 Bean 生命周期）
```

---

## 八、面试速记

- 非自定义 Bean 无法加 `@Component`，需用 **`@Bean` 工厂方法**实例化。
- `@Bean` 标注在**方法**上，**方法返回值**即为 Bean，beanName **默认为方法名**。
- `@Bean` 与 `@Component`：**自定义类用 `@Component`，第三方类用 `@Bean`**。
- `@Configuration` **Full 模式**下方法间调用返回单例（CGLIB 代理），**Lite 模式**会重复创建。
- `@Bean` 方法参数注入四方式：**按类型自动注入、`@Qualifier` 按名称、`@Value` 简单值、`@Autowired` 参数级**。</think>