## 目录

- [[#一、注解与 XML 整合方式对比]]
- [[#二、配置源码（MyBatis 示例）]]
    - [[#2.1 整体结构]]
    - [[#2.2 数据源配置]]
    - [[#2.3 配置 SqlSessionFactoryBean]]
    - [[#2.4 配置 Mapper 包扫描]]
    - [[#2.5 完整示例]]
- [[#三、原理]]
    - [[#3.1 @MapperScan 解析原理]]
    - [[#3.2 关键类说明]]
    - [[#3.3 ClassPathMapperScanner 的关键改造]]
- [[#四、重要技术点 @Import]]
    - [[#4.1 @Import 的三种用法]]
    - [[#4.2 @MapperScan 底层依赖 @Import]]
    - [[#4.3 @EnableXxx 系列与 @Import 的关系]]
- [[#五、三种 @Import 的流程对比]]
- [[#六、整体流程对照图]]
- [[#七、面试速记]]

---

> [!info] 概述
> 与 XML 方式对应，Spring 也支持**注解方式整合第三方框架**。
> 核心思路：**用 `@Bean` 注册框架核心对象 + 用 `@Import` 驱动的注解完成动态扫描注册**。
> 本章以 **MyBatis** 为例，重点讲解 **`@MapperScan`** 与背后的 **`@Import`** 技术点。

## 一、注解与 XML 整合方式对比

| 对比项 | XML 方式 | 注解方式 |
| --- | --- | --- |
| 数据源 | `<bean class="DruidDataSource"/>` | `@Bean` 方法 |
| SqlSessionFactory | `<bean class="SqlSessionFactoryBean"/>` | `@Bean` 方法 |
| Mapper 扫描 | `<bean class="MapperScannerConfigurer"/>` | **`@MapperScan`** |
| 配置载体 | XML 文件 | `@Configuration` 类 |

- 记忆：**注解方式把 XML 的每个 `<bean>` 换成 `@Bean`，把 `MapperScannerConfigurer` 换成 `@MapperScan`。**

---

## 二、配置源码（MyBatis 示例）

### 2.1 整体结构

```
SpringConfig（@Configuration）
   │
   ├─ @ComponentScan("com.example.service")   扫描业务层
   ├─ @MapperScan("com.example.mapper")       扫描 Mapper 接口
   ├─ @PropertySource("classpath:jdbc.properties")
   │
   ├─ @Bean dataSource()             数据源
   └─ @Bean sqlSessionFactory()      SqlSessionFactory
```

### 2.2 数据源配置

```java
@Configuration
@ComponentScan("com.example.service")
@PropertySource("classpath:jdbc.properties")
public class SpringConfig {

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

### 2.3 配置 SqlSessionFactoryBean

`SqlSessionFactoryBean` 是一个 **`FactoryBean<SqlSessionFactory>`**，用于生成 `SqlSessionFactory`。

```java
@Bean
public SqlSessionFactoryBean sqlSessionFactory(DataSource dataSource) {
    SqlSessionFactoryBean factoryBean = new SqlSessionFactoryBean();
    factoryBean.setDataSource(dataSource);
    // 可选：别名包
    factoryBean.setTypeAliasesPackage("com.example.domain");
    // 可选：Mapper XML 位置
    factoryBean.setMapperLocations(
            new PathMatchingResourcePatternResolver()
                    .getResources("classpath:mapper/*.xml"));
    return factoryBean;
}
```

> [!note] 返回值的两种写法
> - **直接返回 `SqlSessionFactoryBean`**：Spring 识别它是 `FactoryBean`，自动调用 `getObject()` 得到 `SqlSessionFactory`。
> - **返回 `SqlSessionFactory`**：手动调用 `factoryBean.getObject()` 返回。

```java
// 写法二：直接返回 SqlSessionFactory
@Bean
public SqlSessionFactory sqlSessionFactory(DataSource dataSource) throws Exception {
    SqlSessionFactoryBean factoryBean = new SqlSessionFactoryBean();
    factoryBean.setDataSource(dataSource);
    return factoryBean.getObject();
}
```

### 2.4 配置 Mapper 包扫描

- 使用 `@MapperScan` 注解，**替代** XML 中的 `MapperScannerConfigurer`。

```java
@Configuration
@ComponentScan("com.example.service")
@MapperScan("com.example.mapper")   // ← 扫描 Mapper 接口所在包
public class SpringConfig {

    @Bean
    public DataSource dataSource(...) { ... }

    @Bean
    public SqlSessionFactoryBean sqlSessionFactory(DataSource dataSource) { ... }
}
```

- `@MapperScan` 常用属性：

| 属性 | 作用 |
| --- | --- |
| `value` / `basePackages` | 指定要扫描的 Mapper 包 |
| `basePackageClasses` | 指定类所在包为基准 |
| `sqlSessionFactoryRef` | 指定使用的 SqlSessionFactory |
| `annotationClass` | 只扫描带某注解的接口 |
| `markerInterface` | 只扫描某父接口的子接口 |

### 2.5 完整示例

```java
@Configuration
@ComponentScan("com.example.service")
@MapperScan("com.example.mapper")
@PropertySource("classpath:jdbc.properties")
public class SpringConfig {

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

    @Bean
    public SqlSessionFactoryBean sqlSessionFactory(DataSource dataSource) {
        SqlSessionFactoryBean factoryBean = new SqlSessionFactoryBean();
        factoryBean.setDataSource(dataSource);
        factoryBean.setTypeAliasesPackage("com.example.domain");
        return factoryBean;
    }
}
```

```java
// Mapper 接口（无需 @Mapper 注解，@MapperScan 自动扫描）
public interface UserMapper {
    User selectById(Integer id);
}
```

```java
@Service
public class UserService {

    @Autowired
    private UserMapper userMapper;   // 直接注入，实际是 Mapper 代理对象
}
```

---

## 三、原理

### 3.1 @MapperScan 解析原理

`@MapperScan` 的本质是 **`@Import(MapperScannerRegistrar.class)`**，整条链路如下：

```
@MapperScan("com.example.mapper")
   │
   ▼
@Import(MapperScannerRegistrar.class)      ← 关键
   │
   ▼
MapperScannerRegistrar
（实现 ImportBeanDefinitionRegistrar）
   │
   ▼
registerBeanDefinitions()
   读取 @MapperScan 属性，注册 MapperScannerConfigurer 的 BeanDefinition
   │
   ▼
MapperScannerConfigurer
（实现 BeanDefinitionRegistryPostProcessor）
   │
   ▼
postProcessBeanDefinitionRegistry()
   创建 ClassPathMapperScanner
   │
   ▼
ClassPathMapperScanner.doScan()
   ├─ 重写 isCandidateComponent()，允许"接口"成为候选
   ├─ 扫描包下的 Mapper 接口
   └─ 为每个接口注册 MapperFactoryBean 的 BeanDefinition
   │
   ▼
MapperFactoryBean（FactoryBean<T>）
   │
   ▼
getObject() → 通过 SqlSession 生成 Mapper 接口的动态代理对象
```

### 3.2 关键类说明

| 类 | 类型 | 作用 |
| --- | --- | --- |
| `MapperScannerRegistrar` | `ImportBeanDefinitionRegistrar` | 读取 `@MapperScan`，注册扫描器 |
| `MapperScannerConfigurer` | `BeanDefinitionRegistryPostProcessor` | 触发 Mapper 扫描 |
| `ClassPathMapperScanner` | 继承 `ClassPathBeanDefinitionScanner` | 扫描 Mapper 接口 |
| `MapperFactoryBean` | `FactoryBean<T>` | 生成 Mapper 代理对象 |

> [!important] 两个核心机制
> - **`ImportBeanDefinitionRegistrar`**：让 `@MapperScan` 能"动态注册"扫描器。
> - **`FactoryBean`**：因为 Mapper 是接口，无法直接实例化，用 `FactoryBean` 生成**动态代理**。
> - 与 XML 方式对比：XML 用 `MapperScannerConfigurer` 显式配置，注解用 `@MapperScan` + `@Import` 隐式完成。

### 3.3 ClassPathMapperScanner 的关键改造

普通的 `ClassPathBeanDefinitionScanner` **只接受类**，而 Mapper 是**接口**，所以 MyBatis 重写了判断逻辑：

```java
// ClassPathMapperScanner 的核心改造
@Override
protected boolean isCandidateComponent(AnnotatedBeanDefinition beanDefinition) {
    // 普通扫描器要求独立+具体类，这里改为允许接口
    return beanDefinition.getMetadata().isInterface()
            && beanDefinition.getMetadata().isIndependent();
}
```

- 扫描到接口后，把 BeanDefinition 的 class 改为 **`MapperFactoryBean`**，并把接口类型设置进去。
- 这样每个 Mapper 接口在容器中对应的实际 Bean 类型是 `MapperFactoryBean`。

---

## 四、重要技术点 @Import

`@Import` 是 Spring 注解整合第三方框架的**核心扩展点**，用于在配置类中导入其他配置 / Bean。

### 4.1 @Import 的三种用法

| 用法 | 写法 | 说明 | 典型应用 |
| --- | --- | --- | --- |
| ① 导入普通类 | `@Import(User.class)` | 直接注册为 Bean | 简单导入 |
| ② `ImportSelector` | `@Import(MySelector.class)` | **批量、按条件**动态导入 | `@EnableXxx` |
| ③ `ImportBeanDefinitionRegistrar` | `@Import(MyRegistrar.class)` | **手动精细**注册 BeanDefinition | **`@MapperScan`** |

**① 导入普通类：**

```java
@Configuration
@Import(User.class)
public class AppConfig { }
```

**② ImportSelector（批量动态导入）：**

- 返回一个**类全限定名数组**，Spring 会批量注册这些类为 Bean。
- 常用于 `@EnableXxx` 系列注解，根据条件动态选择要导入的类。

```java
public class MyImportSelector implements ImportSelector {
    @Override
    public String[] selectImports(AnnotationMetadata metadata) {
        // 返回要注册的类全限定名
        return new String[]{
                "com.example.User",
                "com.example.Order"
        };
    }
}
```

```java
@Configuration
@Import(MyImportSelector.class)
public class AppConfig { }
```

**③ ImportBeanDefinitionRegistrar（手动精细注册）：**

- 可以直接拿到 **`BeanDefinitionRegistry`**，手动注册、修改 `BeanDefinition`。
- **功能最强、最灵活**，`@MapperScan` 用的就是这种方式。

```java
public class MyRegistrar implements ImportBeanDefinitionRegistrar {
    @Override
    public void registerBeanDefinitions(
            AnnotationMetadata metadata,
            BeanDefinitionRegistry registry) {

        // 手动构造并注册 BeanDefinition
        BeanDefinition bd = BeanDefinitionBuilder
                .genericBeanDefinition(User.class)
                .getBeanDefinition();
        registry.registerBeanDefinition("user", bd);
    }
}
```

```java
@Configuration
@Import(MyRegistrar.class)
public class AppConfig { }
```

### 4.2 @MapperScan 底层依赖 @Import

`@MapperScan` 的源码非常简单，核心就一句 `@Import`：

```java
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.TYPE)
@Documented
@Import(MapperScannerRegistrar.class)   // ← 核心：导入注册器
public @interface MapperScan {

    String[] value() default {};
    String[] basePackages() default {};
    Class<?>[] basePackageClasses() default {};
    Class<? extends BeanNameGenerator> nameGenerator() default BeanNameGenerator.class;
    // ...
}
```

- `@MapperScan` 本身**不做任何扫描逻辑**，扫描能力完全委托给 `MapperScannerRegistrar`。
- `MapperScannerRegistrar` 实现 `ImportBeanDefinitionRegistrar`，在 `registerBeanDefinitions()` 中完成扫描器的注册。

### 4.3 @EnableXxx 系列与 @Import 的关系

Spring 中大量 `@EnableXxx` 注解**本质都是 `@Import`**：

| 注解 | 底层 @Import 的目标 | 作用 |
| --- | --- | --- |
| `@EnableTransactionManagement` | `TransactionManagementConfigurationSelector` | 开启事务管理 |
| `@EnableAspectJAutoProxy` | `AspectJAutoProxyRegistrar` | 开启 AOP 自动代理 |
| `@EnableCaching` | `CachingConfigurationSelector` | 开启缓存 |
| `@EnableScheduling` | `SchedulingConfiguration` | 开启定时任务 |
| `@MapperScan` | `MapperScannerRegistrar` | 开启 Mapper 扫描 |

> [!tip] 核心结论
> **`@Import` 是 Spring 注解方式集成第三方框架/功能的"万能入口"。**
> 只要一个注解上标注了 `@Import`，就能在配置类被解析时，触发额外的 Bean 注册逻辑。

---

## 五、三种 @Import 的流程对比

```
@Import(Xxx.class)
   │  普通类
   ▼
直接注册为 BeanDefinition

@Import(XxxImportSelector.class)
   │  实现 ImportSelector
   ▼
selectImports() 返回类名数组
   ▼
批量注册为 BeanDefinition

@Import(XxxRegistrar.class)
   │  实现 ImportBeanDefinitionRegistrar
   ▼
registerBeanDefinitions() 手动控制
   ▼
精细注册 BeanDefinition（MyBatis 走这条）
```

---

## 六、整体流程对照图

```
┌─────────────────── XML 方式 ───────────────────┐
│ <bean class="MapperScannerConfigurer"/>        │
│        │                                       │
│        ▼                                       │
│ MapperScannerConfigurer                        │
│ (BeanDefinitionRegistryPostProcessor)          │
└────────────────────────────────────────────────┘
                     │
                     ▼
     ┌────────────────────────────────────┐
     │      ClassPathMapperScanner        │
     │          .doScan()                 │
     │  扫描 Mapper 接口（允许接口）        │
     │  注册 MapperFactoryBean            │
     └────────────────────────────────────┘
                     ▲
                     │
┌────────────────── 注解方式 ────────────────────┐
│ @MapperScan("com.example.mapper")              │
│        │                                       │
│        ▼                                       │
│ @Import(MapperScannerRegistrar.class)          │
│ (ImportBeanDefinitionRegistrar)                │
│        │                                       │
│        ▼                                       │
│ 注册 MapperScannerConfigurer 的 BeanDefinition  │
└────────────────────────────────────────────────┘
```

- 两种方式**最终都汇聚到 `ClassPathMapperScanner`**，扫描出接口后注册 `MapperFactoryBean`。
- 区别仅在于"**谁来触发扫描**"：
    - XML：`MapperScannerConfigurer` 显式配置。
    - 注解：`@MapperScan` **通过 `@Import` 隐式引入**。

---

## 七、面试速记

- 注解方式整合 MyBatis 三大件：**`@Bean` 数据源、`@Bean SqlSessionFactoryBean`、`@MapperScan`**。
- `@MapperScan` 替代 XML 的 **`MapperScannerConfigurer`**。
- `@MapperScan` 底层核心是 **`@Import(MapperScannerRegistrar.class)`**。
- `@MapperScan` 解析链路：**`@Import` → `MapperScannerRegistrar`（`ImportBeanDefinitionRegistrar`）→ `MapperScannerConfigurer`（`BeanDefinitionRegistryPostProcessor`）→ `ClassPathMapperScanner` → `MapperFactoryBean`（`FactoryBean`）**。
- Mapper 是**接口**，靠 **`MapperFactoryBean`（`FactoryBean`）** 生成**动态代理对象**。
- **`@Import` 三种用法**：**直接导入类、`ImportSelector`（批量）、`ImportBeanDefinitionRegistrar`（手动，MyBatis 用）**。
- Spring 的 **`@EnableXxx` 系列注解本质都是 `@Import`**。