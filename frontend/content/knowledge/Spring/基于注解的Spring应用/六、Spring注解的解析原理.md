## 目录

- [[#一、组件扫描概述]]
- [[#二、基于 XML 配置组件扫描]]
    - [[#2.1 配置方式]]
    - [[#2.2 解析原理]]
    - [[#2.3 关键源码（简化）]]
- [[#三、配置类配置组件扫描]]
    - [[#3.1 配置方式]]
    - [[#3.2 解析原理]]
    - [[#3.3 关键源码（简化）]]
- [[#四、两种方式对比]]
- [[#五、核心：ClassPathBeanDefinitionScanner]]
    - [[#5.1 扫描流程]]
    - [[#5.2 候选组件判断条件]]
    - [[#5.3 为什么用 ASM 而不是反射]]
- [[#六、@ComponentScan 属性详解]]
- [[#七、整体流程对照图]]
- [[#八、面试速记]]

---

> [!info] 概述
> Spring 能够识别 `@Component` 等注解并注册 Bean，靠的是**组件扫描（Component Scan）** 机制。
> 无论是 **XML 的 `<context:component-scan>`** 还是 **配置类的 `@ComponentScan`**，底层最终都调用 **`ClassPathBeanDefinitionScanner`** 完成扫描与注册。

## 一、组件扫描概述

- **组件扫描**：Spring 自动扫描指定包下的类，把标注了 `@Component`（及其衍生注解）的类注册为 Spring Bean。
- 扫描的**目标注解**：

| 注解 | 说明 |
| --- | --- |
| `@Component` | 基础组件注解 |
| `@Controller` | 控制层（衍生） |
| `@Service` | 业务层（衍生） |
| `@Repository` | 数据层（衍生） |
| `@Configuration` | 配置类（衍生） |

- 两种配置方式：

| 配置方式 | 写法 | 配置载体 |
| --- | --- | --- |
| XML 方式 | `<context:component-scan base-package=".."/>` | XML 文件 |
| 配置类方式 | `@ComponentScan("..")` | Java 配置类 |

---

## 二、基于 XML 配置组件扫描

### 2.1 配置方式

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:context="http://www.springframework.org/schema/context"
       xsi:schemaLocation="
           http://www.springframework.org/schema/beans
           http://www.springframework.org/schema/beans/spring-beans.xsd
           http://www.springframework.org/schema/context
           http://www.springframework.org/schema/context/spring-context.xsd">

    <!-- 开启组件扫描 -->
    <context:component-scan base-package="com.example"/>
</beans>
```

### 2.2 解析原理

`<context:component-scan>` 属于 **context 命名空间**，其解析链路如下：

```
1. Spring 解析 XML 时遇到 context 命名空间
        │
        ▼
2. 读取 META-INF/spring.handlers
   找到 context URI → ContextNamespaceHandler
        │
        ▼
3. ContextNamespaceHandler.init() 注册：
   "component-scan" → ComponentScanBeanDefinitionParser
        │
        ▼
4. ComponentScanBeanDefinitionParser.parse()
        │
        ├─ 读取 base-package 等属性
        ├─ 创建 ClassPathBeanDefinitionScanner
        ├─ 配置 include/exclude 过滤器
        └─ 调用 scanner.doScan(packages)
        │
        ▼
5. ClassPathBeanDefinitionScanner.doScan()
   扫描、判断、注册 BeanDefinition
```

> [!note] 关键点
> - XML 方式的入口是 **`ComponentScanBeanDefinitionParser`**（属于 `BeanDefinitionParser`）。
> - 它由 **`ContextNamespaceHandler`** 在 `init()` 中注册。
> - 真正的扫描逻辑在 **`ClassPathBeanDefinitionScanner.doScan()`**。

### 2.3 关键源码（简化）

```java
// ComponentScanBeanDefinitionParser 的核心逻辑
public BeanDefinition parse(Element element, ParserContext parserContext) {
    // 1. 读取 base-package
    String[] basePackages = StringUtils.tokenizeToStringArray(
            element.getAttribute(BASE_PACKAGE_ATTRIBUTE),
            ConfigurableApplicationContext.CONFIG_LOCATION_DELIMITERS);

    // 2. 创建扫描器
    ClassPathBeanDefinitionScanner scanner =
            configureScanner(parserContext, element);

    // 3. 执行扫描
    Set<BeanDefinitionHolder> beanDefinitions = scanner.doScan(basePackages);

    // 4. 注册解析到的 BeanDefinition
    registerComponents(parserContext.getReaderContext(), beanDefinitions, element);
    return null;
}
```

---

## 三、配置类配置组件扫描

### 3.1 配置方式

```java
@Configuration
@ComponentScan("com.example")
public class SpringConfig {
}
```

```java
ApplicationContext ctx =
        new AnnotationConfigApplicationContext(SpringConfig.class);
```

### 3.2 解析原理

`@ComponentScan` 的解析由 **`ConfigurationClassPostProcessor`** 完成（这是 Spring 注解体系的**核心后置处理器**）：

```
1. 容器 refresh()
        │
        ▼
2. invokeBeanFactoryPostProcessors()
        │
        ▼
3. ConfigurationClassPostProcessor
   (实现 BeanDefinitionRegistryPostProcessor)
        │
        ▼
4. ConfigurationClassParser 解析配置类
        │
        ├─ 解析 @Configuration / @Component / @Bean
        ├─ 解析 @ComponentScan → processComponentScan()
        ├─ 解析 @Import
        └─ 解析 @PropertySource
        │
        ▼
5. 遇到 @ComponentScan 时
   创建 ClassPathBeanDefinitionScanner 执行 doScan()
        │
        ▼
6. 扫描到的类如果也是配置类
   会被再次放入解析队列（循环解析）
```

> [!important] 与 XML 方式的本质区别
> - XML 方式：由 **`ComponentScanBeanDefinitionParser`** 直接解析、扫描一次。
> - 配置类方式：由 **`ConfigurationClassPostProcessor`** 驱动，**支持循环解析**——扫描到的类若是配置类，会被**继续解析**，从而支持嵌套配置。

### 3.3 关键源码（简化）

```java
// ConfigurationClassParser 中处理 @ComponentScan
private void processComponentScan(...) {
    // 从注解中读取 basePackages
    AnnotationAttributes ann = ...;

    // 创建扫描器（与 XML 相同的 ClassPathBeanDefinitionScanner）
    ClassPathBeanDefinitionScanner scanner = new ClassPathBeanDefinitionScanner(...);

    // 扫描
    Set<BeanDefinitionHolder> scannedBeans = scanner.doScan(basePackages);

    // 扫描结果再次解析（支持嵌套 @Configuration）
    for (BeanDefinitionHolder holder : scannedBeans) {
        this.parse(/* 将扫描到的类作为配置类继续解析 */);
    }
}
```

---

## 四、两种方式对比

| 对比项 | XML 方式 | 配置类方式 |
| --- | --- | --- |
| 配置载体 | `<context:component-scan>` | `@ComponentScan` |
| 入口类 | `ComponentScanBeanDefinitionParser` | `ConfigurationClassPostProcessor` |
| 触发时机 | XML 解析阶段 | `invokeBeanFactoryPostProcessors()` 阶段 |
| 是否循环解析 | ❌ 一般一次 | ✅ 支持嵌套配置循环解析 |
| 底层扫描器 | `ClassPathBeanDefinitionScanner` | `ClassPathBeanDefinitionScanner`（相同） |
| include/exclude 过滤 | 支持 | 支持 |

> [!tip] 核心结论
> 两种方式**配置写法不同、入口不同，但底层扫描逻辑完全一致**，都是 **`ClassPathBeanDefinitionScanner.doScan()`**。

---

## 五、核心：ClassPathBeanDefinitionScanner

这是组件扫描的**真正执行者**，无论哪种配置方式最终都走到这里。

### 5.1 扫描流程

```
doScan(String... basePackages)
   │
   ▼
findCandidateComponents(basePackage)   查找候选组件
   │
   ├─ PathMatchingResourcePatternResolver 扫描 classpath 下的 .class 文件
   │
   ├─ SimpleMetadataReader（基于 ASM）读取字节码元数据
   │
   └─ isCandidateComponent() 判断是否候选组件
   │
   ▼
registerBeanDefinition()               注册到容器
   │
   ▼
返回 Set<BeanDefinitionHolder>
```

### 5.2 候选组件判断条件

一个类要成为候选组件，需满足：

| 条件 | 说明 |
| --- | --- |
| ① 有 `@Component` | 或衍生注解（`@Controller` / `@Service` / `@Repository` / `@Configuration`） |
| ② 是独立类 | 独立（非接口、非静态内部类嵌套问题），顶层类 |
| ③ 通过过滤器 | 满足 `includeFilters`，不命中 `excludeFilters` |
| ④ 满足条件装配 | 如 `@Conditional` / `@Profile` |

### 5.3 为什么用 ASM 而不是反射

- 扫描时使用 **`SimpleMetadataReader`**（基于 **ASM** 字节码技术）读取类的元数据。
- **好处**：
    - **不加载类**，避免触发类的静态初始化，性能更高、更安全。
    - 只读取注解信息即可判断是否是候选组件。
- 只有**确定要注册**时，才在后续实例化阶段真正加载类。

> [!note] 记忆点
> **扫描阶段读字节码（ASM），实例化阶段才加载类（反射）。**

---

## 六、@ComponentScan 属性详解

`@ComponentScan` 的属性与 XML 一一对应：

| 属性 | XML 对应 | 作用 |
| --- | --- | --- |
| `basePackages` / `value` | `base-package` | 指定扫描的包 |
| `includeFilters` | `<context:include-filter>` | 只包含符合条件的组件 |
| `excludeFilters` | `<context:exclude-filter>` | 排除符合条件的组件 |
| `lazyInit` | `lazy-init` | 是否懒加载 |
| `nameGenerator` | `name-generator` | Bean 名称生成器 |

```java
@Configuration
@ComponentScan(
    basePackages = "com.example",
    excludeFilters = @ComponentScan.Filter(
        type = FilterType.ANNOTATION,
        classes = Repository.class        // 排除 @Repository
    )
)
public class SpringConfig { }
```

**过滤器类型（FilterType）：**

| 类型 | 含义 |
| --- | --- |
| `ANNOTATION` | 按注解过滤（默认） |
| `ASSIGNABLE_TYPE` | 按类型过滤 |
| `ASPECTJ` | 按 AspectJ 表达式 |
| `REGEX` | 按正则表达式 |
| `CUSTOM` | 自定义 TypeFilter |

---

## 七、整体流程对照图

```
┌──────────────────── XML 方式 ────────────────────┐
│ <context:component-scan base-package=".."/>       │
│        │                                          │
│        ▼                                          │
│ ContextNamespaceHandler                           │
│        │                                          │
│        ▼                                          │
│ ComponentScanBeanDefinitionParser.parse()         │
└──────────────────────────────────────────────────┘
                      │
                      ▼
      ┌─────────────────────────────────────┐
      │   ClassPathBeanDefinitionScanner     │
      │            .doScan()                 │
      │  ┌───────────────────────────────┐   │
      │  │ 扫描 .class → ASM 读元数据     │   │
      │  │ isCandidateComponent 判断      │   │
      │  │ 注册 BeanDefinition            │   │
      │  └───────────────────────────────┘   │
      └─────────────────────────────────────┘
                      ▲
                      │
┌──────────────────── 配置类方式 ──────────────────┐
│ @Configuration + @ComponentScan("..")             │
│        │                                          │
│        ▼                                          │
│ ConfigurationClassPostProcessor                   │
│        │                                          │
│        ▼                                          │
│ ConfigurationClassParser 解析 → processComponentScan │
│        │                                          │
│        ▼                                          │
│ 扫描结果循环解析（支持嵌套配置）                    │
└──────────────────────────────────────────────────┘
```

---

## 八、面试速记

- 组件扫描**两种配置方式**：**XML 的 `<context:component-scan>`** 与 **配置类的 `@ComponentScan`**。
- XML 方式入口：**`ContextNamespaceHandler` → `ComponentScanBeanDefinitionParser`**。
- 配置类方式入口：**`ConfigurationClassPostProcessor` → `ConfigurationClassParser`**。
- 两者底层**都调用 `ClassPathBeanDefinitionScanner.doScan()`**，扫描逻辑一致。
- 配置类方式**支持循环解析**：扫描到的类若是配置类会继续解析，支持嵌套 `@Configuration`。
- 扫描时用 **ASM（`SimpleMetadataReader`）读字节码**，不加载类；推断候选组件的条件含 `@Component`、独立类、过滤器、`@Conditional`。