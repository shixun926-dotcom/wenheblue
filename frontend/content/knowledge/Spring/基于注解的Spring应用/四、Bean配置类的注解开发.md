## 目录

- [[#一、@Configuration 概述]]
    - [[#1.1 定义与等价关系]]
    - [[#1.2 基本用法]]
- [[#二、@Configuration 的核心作用]]
- [[#三、@Configuration 与 @Component 的区别]]
- [[#四、proxyBeanMethods —— Full 模式 vs Lite 模式]]
- [[#五、@Configuration 的常用组合注解]]
    - [[#5.1 @ComponentScan —— 组件扫描]]
    - [[#5.2 @PropertySource —— 加载配置文件]]
    - [[#5.3 @Import —— 导入其他配置 / Bean]]
    - [[#5.4 @Bean —— 声明 Bean]]
    - [[#5.5 @EnableXxx —— 功能开关]]
- [[#六、@Import —— 导入配置类 / Bean（重点）]]
    - [[#6.1 方式①：直接导入类]]
    - [[#6.2 方式②：ImportSelector（动态批量导入）]]
    - [[#6.3 方式③：ImportBeanDefinitionRegistrar（手动注册）]]
- [[#七、配置类的组合方式]]
    - [[#7.1 多个配置类]]
    - [[#7.2 通过 @Import 组合]]
    - [[#7.3 通过 @ComponentScan 自动扫描]]
- [[#八、配置类的加载方式]]
- [[#九、整体结构小结]]
- [[#十、面试速记]]

---

> [!info] 概述
> `@Configuration` 是 Spring 的**核心配置注解**，标注在类上，表示该类是一个**配置类**。
> 配置类 **≈ 一个 XML 配置文件**，类中的 `@Bean` 方法 ≈ XML 中的 `<bean>` 标签。

## 一、@Configuration 概述

### 1.1 定义与等价关系

| XML 配置 | 注解配置 |
| --- | --- |
| `applicationContext.xml` | `@Configuration` 类 |
| `<bean id=".." class=".."/>` | `@Bean` 方法 |
| `<context:component-scan>` | `@ComponentScan` |
| `<context:property-placeholder>` | `@PropertySource` |

### 1.2 基本用法

```java
@Configuration
public class SpringConfig {

    @Bean
    public DataSource dataSource() {
        return new DruidDataSource();
    }
}
```

```java
// 加载配置类
ApplicationContext ctx =
        new AnnotationConfigApplicationContext(SpringConfig.class);
DataSource ds = ctx.getBean(DataSource.class);
```

---

## 二、@Configuration 的核心作用

- **① 声明配置类**：告诉 Spring 这是一个配置类，会被容器识别。
- **② 注册 Bean**：类中被 `@Bean` 标注的方法会被解析为 BeanDefinition。
- **③ 保证单例（CGLIB 代理）**：默认 `proxyBeanMethods = true`，配置类被 CGLIB 代理，方法间调用返回**同一个单例**。
- **④ 组合其他注解**：可与 `@ComponentScan`、`@PropertySource`、`@Import` 等组合，形成完整的配置。

> [!tip] 一句话记忆
> `@Configuration` = **XML 配置文件的注解版** + **CGLIB 代理增强**。

---

## 三、@Configuration 与 @Component 的区别

| 对比项 | `@Configuration` | `@Component` |
| --- | --- | --- |
| 本质 | 特殊的 `@Component` | 普通组件 |
| 是否被代理 | ✅ 默认 CGLIB 代理 | ❌ 不代理 |
| 方法间调用 | 返回**单例** | 返回**新对象** |
| 作用 | 定义配置、声明 Bean | 注册普通组件 |
| 适用 | 配置类 | Service / Dao 等 |

```java
// @Configuration 是 @Component 的衍生
@Target(ElementType.TYPE)
@Component     // ← 底层也是 @Component
public @interface Configuration {
    boolean proxyBeanMethods() default true;
}
```

> [!note] 关键点
> - `@Configuration` 本质上是一个**被 `@Component` 标注的特殊注解**。
> - 最大区别在于 **CGLIB 代理**，保证配置类内方法调用返回单例。

---

## 四、proxyBeanMethods —— Full 模式 vs Lite 模式

`@Configuration` 有一个属性 `proxyBeanMethods`，控制是否启用 CGLIB 代理：

| 模式 | 取值 | 是否代理 | 方法间调用 |
| --- | --- | --- | --- |
| **Full 模式** | `true`（默认） | ✅ CGLIB 代理 | 返回**单例** |
| **Lite 模式** | `false` | ❌ 不代理 | 返回**新对象** |

```java
@Configuration(proxyBeanMethods = false)   // Lite 模式
public class AppConfig {

    @Bean
    public DataSource dataSource() {
        return new DruidDataSource();
    }

    @Bean
    public JdbcTemplate jdbcTemplate() {
        // Lite 模式下，dataSource() 是普通调用，会 new 新对象！
        return new JdbcTemplate(dataSource());
    }
}
```

```java
@Configuration    // Full 模式（等价于 proxyBeanMethods = true）
public class AppConfig {

    @Bean
    public DataSource dataSource() {
        return new DruidDataSource();
    }

    @Bean
    public JdbcTemplate jdbcTemplate() {
        // Full 模式下，dataSource() 走代理，返回单例，不会重复创建
        return new JdbcTemplate(dataSource());
    }
}
```

> [!warning] 使用建议
> - **有方法间调用依赖** → Full 模式（默认，`true`）。
> - **无方法间调用、追求性能** → Lite 模式（`false`），可避免代理开销。

---

## 五、@Configuration 的常用组合注解

### 5.1 @ComponentScan —— 组件扫描

- 扫描指定包下的 `@Component` / `@Service` / `@Repository` / `@Controller`。

```java
@Configuration
@ComponentScan("com.example")
public class SpringConfig { }
```

| 属性 | 作用 |
| --- | --- |
| `basePackages` / `value` | 指定扫描的包 |
| `excludeFilters` | 排除某些组件 |
| `includeFilters` | 只包含某些组件 |

### 5.2 @PropertySource —— 加载配置文件

```java
@Configuration
@PropertySource("classpath:jdbc.properties")
public class SpringConfig {
    @Value("${jdbc.url}")
    private String url;
}
```

### 5.3 @Import —— 导入其他配置 / Bean

详见第六节。

### 5.4 @Bean —— 声明 Bean

```java
@Configuration
public class SpringConfig {
    @Bean
    public UserService userService() {
        return new UserService();
    }
}
```

### 5.5 @EnableXxx —— 功能开关

- Spring 中的 `@EnableXxx` 注解（如 `@EnableTransactionManagement`、`@EnableAspectJAutoProxy`）**本质都是 `@Import`**。
- 用于开启某项功能模块。

```java
@Configuration
@EnableTransactionManagement    // 开启事务管理
public class SpringConfig { }
```

---

## 六、@Import —— 导入配置类 / Bean（重点）

`@Import` 用于在配置类中**导入其他配置类或直接注册 Bean**，有三种用法：

| 用法 | 写法 | 说明 |
| --- | --- | --- |
| ① 导入普通类 | `@Import(User.class)` | 直接注册为 Bean |
| ② 导入 `ImportSelector` | `@Import(MySelector.class)` | 动态批量导入 |
| ③ 导入 `ImportBeanDefinitionRegistrar` | `@Import(MyRegistrar.class)` | 手动精细注册 |

### 6.1 方式①：直接导入类

```java
@Configuration
@Import(User.class)   // User 会被注册为 Bean
public class SpringConfig { }
```

### 6.2 方式②：ImportSelector（动态批量导入）

```java
public class MyImportSelector implements ImportSelector {
    @Override
    public String[] selectImports(AnnotationMetadata metadata) {
        // 返回要注册的类的全限定名数组
        return new String[]{"com.example.User", "com.example.Order"};
    }
}
```

```java
@Configuration
@Import(MyImportSelector.class)
public class SpringConfig { }
```

### 6.3 方式③：ImportBeanDefinitionRegistrar（手动注册）

```java
public class MyRegistrar implements ImportBeanDefinitionRegistrar {
    @Override
    public void registerBeanDefinitions(
            AnnotationMetadata metadata,
            BeanDefinitionRegistry registry) {
        // 手动注册 BeanDefinition，可精细控制
        BeanDefinition bd = BeanDefinitionBuilder
                .genericBeanDefinition(User.class).getBeanDefinition();
        registry.registerBeanDefinition("user", bd);
    }
}
```

```java
@Configuration
@Import(MyRegistrar.class)
public class SpringConfig { }
```

> [!important] 三种方式选择
> - **固定类** → 方式① `@Import(Xxx.class)`。
> - **批量按条件导入** → 方式② `ImportSelector`。
> - **需要手动控制注册细节** → 方式③ `ImportBeanDefinitionRegistrar`。

---

## 七、配置类的组合方式

### 7.1 多个配置类

- 可以定义多个 `@Configuration` 类，互相分割不同模块的配置。

```java
@Configuration
@ComponentScan("com.example.service")
public class ServiceConfig { }

@Configuration
public class DataSourceConfig {
    @Bean
    public DataSource dataSource() { ... }
}
```

### 7.2 通过 @Import 组合

```java
@Configuration
@Import({ServiceConfig.class, DataSourceConfig.class})
public class AppConfig { }
```

### 7.3 通过 @ComponentScan 自动扫描

- 被 `@ComponentScan` 扫描到的 `@Configuration` 类会被**自动注册**。

```java
@Configuration
@ComponentScan("com.example")   // 该包下所有 @Configuration 都会被加载
public class AppConfig { }
```

---

## 八、配置类的加载方式

| 加载方式 | 代码 |
| --- | --- |
| 直接传配置类 | `new AnnotationConfigApplicationContext(AppConfig.class)` |
| 指定包扫描 | `new AnnotationConfigApplicationContext("com.example")` |
| 先注册再刷新 | `ctx.register(AppConfig.class); ctx.refresh();` |

```java
// 方式一：直接传入配置类
ApplicationContext ctx =
        new AnnotationConfigApplicationContext(AppConfig.class);

// 方式二：传入包名（自动扫描该包）
ApplicationContext ctx2 =
        new AnnotationConfigApplicationContext("com.example");

// 方式三：手动注册
AnnotationConfigApplicationContext ctx3 =
        new AnnotationConfigApplicationContext();
ctx3.register(AppConfig.class);
ctx3.refresh();
```

> [!note] 底层原理
> `AnnotationConfigApplicationContext` 内部会：
> 1. 把配置类解析成 `BeanDefinition` 注册。
> 2. 执行 `refresh()` 完成容器初始化（详见 [[七、Spring IOC整体流程总结]]）。

---

## 九、整体结构小结

```
@Configuration（配置类）
   │
   ├─ @ComponentScan     扫描组件（自己写的类）
   │
   ├─ @Bean              注册非自定义 Bean
   │
   ├─ @PropertySource    加载配置文件
   │
   ├─ @Import            导入其他配置 / Bean
   │       ├─ 普通类
   │       ├─ ImportSelector
   │       └─ ImportBeanDefinitionRegistrar
   │
   └─ @EnableXxx         开启功能（本质是 @Import）
```

---

## 十、面试速记

- `@Configuration` 标注配置类，等价于 **XML 配置文件**，是 `@Component` 的衍生注解。
- 核心作用：**声明配置类 + 注册 `@Bean` + CGLIB 代理保证单例 + 组合其他注解**。
- 与 `@Component` 最大区别：**`@Configuration` 默认被 CGLIB 代理，方法间调用返回单例**。
- `proxyBeanMethods`：**`true`（Full，代理，默认）** vs **`false`（Lite，不代理）**。
- 常用组合注解：**`@ComponentScan`、`@PropertySource`、`@Import`、`@Bean`、`@EnableXxx`**。
- `@Import` 三种用法：**直接导入类、`ImportSelector`（批量）、`ImportBeanDefinitionRegistrar`（手动）**。
- `@EnableXxx` 系列注解**本质都是 `@Import`**。</think>