# SpringBoot 原理

## 目录

- [[#一、SpringBoot 与 Spring 的关系]]
    - [[#1.1 两大核心能力]]
    - [[#1.2 约定优于配置的具体体现]]
- [[#二、起步依赖]]
    - [[#2.1 starter 是什么]]
    - [[#2.2 starter 内部装了什么]]
    - [[#2.3 常用 starter 对照]]
    - [[#2.4 起步依赖的代价]]
- [[#三、配置优先级]]
    - [[#3.1 同名配置文件的扩展名顺序]]
    - [[#3.2 全部属性源优先级]]
    - [[#3.3 profile 配置的插入位置]]
    - [[#3.4 如何验证最终生效值]]
- [[#四、Bean 作用域与线程安全]]
    - [[#4.1 五种作用域]]
    - [[#4.2 单例与多例]]
    - [[#4.3 单例 Bean 何时实例化]]
    - [[#4.4 单例 Bean 是否线程安全]]
    - [[#4.5 有状态单例的四种解法]]
- [[#五、第三方 Bean 的注册]]
    - [[#5.1 为什么第三方类的注解不生效]]
    - [[#5.2 方案一：Bean 方法手动注册]]
    - [[#5.3 方案二：Import 导入]]
    - [[#5.4 方案三：扩大组件扫描范围]]
    - [[#5.5 五种方案对比]]
- [[#六、条件装配]]
    - [[#6.1 Conditional 的作用机制]]
    - [[#6.2 衍生注解清单]]
    - [[#6.3 作用位置与执行时机]]
    - [[#6.4 自定义条件]]
- [[#七、自动配置原理]]
    - [[#7.1 SpringBootApplication 拆解]]
    - [[#7.2 候选配置类的加载链路]]
    - [[#7.3 自动配置类的三个要素]]
    - [[#7.4 完整流程]]
    - [[#7.5 用户配置为何能覆盖自动配置]]
- [[#八、自定义 starter]]
    - [[#8.1 命名规范]]
    - [[#8.2 两个模块的职责划分]]
    - [[#8.3 autoconfigure 模块的实现]]
    - [[#8.4 starter 模块的实现]]
    - [[#8.5 使用者只需引一个依赖]]
    - [[#8.6 验证与调试]]
- [[#九、易错点清单]]
- [[#十、速查表与自测]]
    - [[#10.1 核心结论速查]]
    - [[#10.2 自测问题]]

---

> **核心结论**：SpringBoot 不是新框架，而是 Spring 的**脚手架层**。它只做三件事——把依赖打包成 starter、把配置收拢成属性文件、把常用 Bean 的装配过程写成带条件的自动配置类，让开发者从「配 XML / 写配置类」转为「引依赖 + 改属性」。

---

## 一、SpringBoot 与 Spring 的关系

**本章目录**

- [[#1.1 两大核心能力]]
- [[#1.2 约定优于配置的具体体现]]

### 1.1 两大核心能力

| 能力 | 解决的问题 | 实现手段 |
| --- | --- | --- |
| 起步依赖 | 依赖版本冲突、jar 包选型困难 | starter 聚合依赖并统一版本，由父 POM 的 `dependencyManagement` 管控 |
| 自动配置 | 大量样板配置类需要手写 | 条件装配 + 自动配置类清单，按 classpath 与已有 Bean 动态决定是否注册 |

两者互补：**starter 负责「有什么」**（类路径上有哪些库），**自动配置负责「怎么连」**（检测到这些库后自动装配）。

### 1.2 约定优于配置的具体体现

- 配置文件固定叫 `application.properties` / `application.yml`，放在约定位置即被加载，无需显式声明
- 启动类固定放在根包，`@ComponentScan` 默认扫描其所在包及子包
- 静态资源固定放 `classpath:/static/`，模板放 `classpath:/templates/`
- 内嵌 Tomcat 默认监听 8080，无需部署 war 包
- 主类命名习惯为 `XxxApplication`，Maven 插件据此定位启动类

> [!note] 「约定」可以被打破，但需要显式声明
> 约定只是默认值。改端口写 `server.port`，改扫描范围写 `@ComponentScan("com.example")` 或 `scanBasePackages`，改配置文件位置用 `spring.config.location`。所谓「零配置」是「零必需配置」，不是「不可配置」。

---

## 二、起步依赖

**本章目录**

- [[#2.1 starter 是什么]]
- [[#2.2 starter 内部装了什么]]
- [[#2.3 常用 starter 对照]]
- [[#2.4 起步依赖的代价]]

### 2.1 starter 是什么

starter（起步依赖）本质是一个**只有 `pom.xml`、几乎不含代码的 Maven 模块**，作用是把某一技术栈所需的全部依赖按兼容版本聚合到一起。

```xml
<!-- 只写这一条，就引入了 spring-webmvc、内嵌 tomcat、jackson、validation -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
```

- 不写 `<version>` 的原因：父 POM `spring-boot-starter-parent` → `spring-boot-dependencies` 的 `dependencyManagement` 已锁定版本
- 版本一致性由官方维护，避免「Spring 5 配 Jackson 2.9 缺方法」这类传递依赖冲突

### 2.2 starter 内部装了什么

以 `spring-boot-starter-web` 为例，它自身没有业务代码，只声明依赖：

| 传递引入的依赖 | 作用 |
| --- | --- |
| `spring-boot-starter` | 核心：自动配置、日志（logback）、`SpringApplication` |
| `spring-boot-starter-json` | Jackson 序列化 |
| `spring-boot-starter-tomcat` | 内嵌 Servlet 容器 |
| `spring-web` / `spring-webmvc` | MVC 与 REST 支持 |

> [!warning] 只引 starter 不代表功能自动可用
> starter 只解决「类路径上有没有」。真正让功能跑起来的是配套的自动配置类，而它是否生效还受条件判断约束。例如引了 `spring-boot-starter-data-redis` 但未配置 `spring.data.redis.host`，启动会因缺少连接信息而失败。另外从 Spring Boot 2.3 起，`spring-boot-starter-web` 不再传递 `spring-boot-starter-validation`，参数校验注解（如 `@NotNull`）需自行引入否则静默失效。

### 2.3 常用 starter 对照

| starter | 引入的能力 | 关键自动配置类 |
| --- | --- | --- |
| `spring-boot-starter-web` | MVC、内嵌 Tomcat、JSON | `WebMvcAutoConfiguration`、`ServletWebServerFactoryAutoConfiguration` |
| `spring-boot-starter-jdbc` | 数据源、`JdbcTemplate`、事务 | `DataSourceAutoConfiguration`、`JdbcTemplateAutoConfiguration` |
| `spring-boot-starter-data-redis` | Redis 客户端与模板 | `RedisAutoConfiguration` |
| `spring-boot-starter-validation` | Bean Validation | `ValidationAutoConfiguration` |
| `spring-boot-starter-aop` | AspectJ 代理支持 | `AopAutoConfiguration` |
| `spring-boot-starter-test` | JUnit 5、Mockito、AssertJ | 测试上下文 |

### 2.4 起步依赖的代价

- **隐式依赖膨胀**：一个 web starter 会带入数十个 jar，启动慢、镜像大。可用 `mvn dependency:tree` 核对，必要时用 `<exclusions>` 裁掉不需要的容器（如改用 Undertow）
- **版本被锁定**：想升级单个库需覆盖 `spring-boot-dependencies` 中的属性，可能引入不兼容
- **排障链路变长**：报错栈里的类可能来自从未显式引入的依赖，需靠依赖树定位

---

## 三、配置优先级

**本章目录**

- [[#3.1 同名配置文件的扩展名顺序]]
- [[#3.2 全部属性源优先级]]
- [[#3.3 profile 配置的插入位置]]
- [[#3.4 如何验证最终生效值]]

### 3.1 同名配置文件的扩展名顺序

同一目录下若同时存在多种格式的同名配置，加载顺序为：

```text
application.properties  →  application.yml  →  application.yaml
        优先级最高              其次              最低
```

- 结论：`properties > yml > yaml`，高优先级的值覆盖低优先级，**不是合并后取并集**
- 底层原因：`PropertiesPropertySourceLoader` 与 `YamlPropertySourceLoader` 的 order 值不同，后加载的文档覆盖先加载的
- 实践建议：同一位置只保留一种格式，混用会让排查变得困难

### 3.2 全部属性源优先级

Spring Boot 3 的属性源按以下顺序生效，**序号越小优先级越高**：

| 序号 | 属性源 | 示例 |
| --- | --- | --- |
| 1 | 命令行参数 | `java -jar app.jar --server.port=9090` |
| 2 | `SPRING_APPLICATION_JSON` | 环境变量中传入的 JSON 字符串 |
| 3 | Servlet 初始化参数 | `ServletConfig` / `ServletContext` 的 init-param |
| 4 | JNDI 属性 | `java:comp/env` |
| 5 | Java 系统属性 | `-Dserver.port=9090` |
| 6 | 操作系统环境变量 | `SERVER_PORT=9090` |
| 7 | `RandomValuePropertySource` | `${random.int}` |
| 8 | jar 外部的 profile 配置 | `./config/application-dev.yml` |
| 9 | jar 内部的 profile 配置 | `classpath:/application-dev.yml` |
| 10 | jar 外部的 `application.*` | `./application.yml` |
| 11 | jar 内部的 `application.*` | `classpath:/application.yml` |
| 12 | `@PropertySource` 指定的文件 | 自定义 properties |
| 13 | `SpringApplication.setDefaultProperties` | 代码中的默认值 |

两条高频结论：

- **命令行参数 > 系统属性**：`--server.port` 会覆盖 `-Dserver.port`，这一点与直觉相反，面试常考
- **外部配置 > 内部配置**：`./config/` 下的文件覆盖 jar 内的同名文件，这是容器化部署时用挂载文件改配置的依据

包内配置文件的目录优先级（后者覆盖前者）：

```text
classpath:/  →  classpath:/config/  →  file:./  →  file:./config/  →  file:./config/*/
```

### 3.3 profile 配置的插入位置

profile 专属配置（`application-{profile}.yml`）的优先级**高于**主配置文件，即使它位于更低的目录：

```text
application-dev.yml (classpath:/)   ← 生效，覆盖下一行
application.properties (classpath:/)
```

这就是「`application.properties` 里明明写了端口，实际却不是这个值」的最常见原因——`application-dev.yml` 里也写了 `server.port`。

激活 profile 的三种方式（优先级由高到低）：

1. 命令行：`--spring.profiles.active=dev`
2. 系统属性或环境变量：`-Dspring.profiles.active=dev`、`SPRING_PROFILES_ACTIVE=dev`
3. 配置文件：`spring.profiles.active=dev`

> [!warning] 不要在 application.yml 里用 spring.profiles.active 激活后用同一文件覆盖它
> 主配置文件中声明的 `spring.profiles.active` 属于最低优先级之一。若启动脚本或环境变量中已有其他值，配置文件里的声明会被静默忽略，表现为「改了没反应」。

### 3.4 如何验证最终生效值

| 手段 | 用法 | 适用场景 |
| --- | --- | --- |
| 启动日志 | 日志会打印 `The following N profile(s) are active: dev` | 快速确认 profile |
| Actuator | `/actuator/env`、`/actuator/configprops` | 查看属性来源与最终值 |
| 调试报告 | 启动加 `--debug`，输出 CONDITIONS EVALUATION REPORT | 判断某个自动配置为何未生效 |
| 代码内检查 | 注入 `Environment` 后 `getProperty("server.port")` | 精确定位 |

```java
@Component
public class EnvPrinter implements ApplicationRunner {

    private final Environment env;

    public EnvPrinter(Environment env) {
        this.env = env;
    }

    @Override
    public void run(ApplicationArguments args) {
        // 打印值的来源，比打印值本身更能定位覆盖问题
        if (env instanceof ConfigurableEnvironment ce) {
            ce.getPropertySources().forEach(ps ->
                    System.out.println(ps.getName() + " -> " + ps.getProperty("server.port")));
        }
    }
}
```

---

## 四、Bean 作用域与线程安全

**本章目录**

- [[#4.1 五种作用域]]
- [[#4.2 单例与多例]]
- [[#4.3 单例 Bean 何时实例化]]
- [[#4.4 单例 Bean 是否线程安全]]
- [[#4.5 有状态单例的四种解法]]

### 4.1 五种作用域

Spring Boot 文档列出五种可选作用域（`websocket` 由 `spring-websocket` 模块额外提供）：

| 作用域 | 取值 | 生命周期 | 典型场景 |
| --- | --- | --- | --- |
| 单例 | `singleton`（默认） | 每个容器一个实例，随容器创建与销毁 | 无状态的 Service、DAO、配置类 |
| 多例 | `prototype` | 每次获取都新建，容器不管理销毁 | 有状态对象、非线程安全的工具实例 |
| 请求 | `request` | 每个 HTTP 请求一个实例 | 请求级上下文：当前用户、traceId、租户标识 |
| 会话 | `session` | 每个 HTTP Session 一个实例 | 登录用户信息、购物车 |
| 应用 | `application` | 每个 `ServletContext` 一个实例 | 全局共享的计数器、启动期加载的字典 |

声明方式：

```java
@Component
@RequestScope                      // 等价于 @Scope("request") 或 @Scope(value = "request", proxyMode = TARGET_CLASS)
public class RequestContextHolderBean {
    private String traceId;
    // getter / setter
}
```

> [!warning] request / session / application 仅在 Web 环境可用
> 这三个作用域依赖 `WebApplicationContext` 提供的线程绑定上下文。在非 Web 环境、`@Async` 线程或定时任务中获取，会抛 `IllegalStateException: No thread-bound request found`。异步场景需手动传递参数，或使用 `RequestContextHolder` 显式取出后再传递。

### 4.2 单例与多例

| 维度 | singleton | prototype |
| --- | --- | --- |
| 实例数量 | 全容器一个 | 每次 `getBean` 一个 |
| 创建时机 | 容器启动时（默认） | 每次获取时 |
| 销毁回调 | 容器关闭时调用 `@PreDestroy` | 容器不调用，由调用方负责 |
| 内存占用 | 常驻，数量等于 Bean 定义数 | 用后即弃，取决于调用频率 |
| 注入到单例中的表现 | 天然单例 | **只注入一次**，之后拿到的都是同一个早期实例 |

`prototype` 注入 `singleton` 会出现「多例变单例」的错觉：

```java
@Service
public class OrderService {

    // 构造器注入只发生一次，之后每次调用用的都是同一个 task 实例
    private final ReportTask task;

    public OrderService(ReportTask task) {
        this.task = task;
    }
}
```

正确做法是延迟获取，见 4.5 节的 `ObjectProvider`。

### 4.3 单例 Bean 何时实例化

默认**容器启动时**实例化，链路是：

1. `AbstractApplicationContext.refresh()` 调用 `finishBeanFactoryInitialization()`
2. 该方法触发 `preInstantiateSingletons()`
3. 遍历 `beanDefinitionNames`，对非抽象、非懒加载、单例的 Bean 依次调用 `getBean()`

以下情况会推迟到首次使用：

| 情况 | 说明 |
| --- | --- |
| 类或 Bean 方法上有 `@Lazy` | 首次获取时才创建 |
| 全局懒加载 | `spring.main.lazy-initialization=true` |
| `prototype` 作用域 | 本身就是按需创建 |
| `FactoryBean` 的产物 | 取决于 `getObject()` 调用时机 |
| `@DependsOn` 依赖尚未就绪 | 会被依赖链提前触发 |

> [!tip] 启动慢可先怀疑单例预实例化
> 大量单例在启动时集中初始化，其中若包含耗时操作（连数据库、拉配置、建连接池），启动时间会被线性拖长。用 `--debug` 或 `ApplicationStartup` 打点可定位具体 Bean。但懒加载只是把耗时挪到首次请求，不能真正消除，反而会把问题推迟到线上首个流量到来时爆发。

### 4.4 单例 Bean 是否线程安全

结论：**Spring 不保证单例 Bean 线程安全，线程安全取决于 Bean 自身是否有可变共享状态。**

| Bean 形态 | 是否线程安全 | 原因 |
| --- | --- | --- |
| 只有方法、局部变量、方法参数 | 安全 | 局部变量在栈上，线程私有 |
| 持有 `@Autowired` 注入的依赖字段 | 安全 | 初始化后不再改写，属于安全发布 |
| 持有可变的成员变量并读写 | **不安全** | 多线程共享同一实例的同一字段 |
| 持有 `SimpleDateFormat`、`Calendar` 等非线程安全对象 | **不安全** | 内部状态会被并发破坏 |

```java
@Service
public class CounterService {

    private int count = 0;                 // 危险：所有请求共用

    public int increment() {
        return ++count;                     // 非原子操作，并发下计数丢失
    }
}
```

Spring 的 `Controller`、`Service`、`Repository` 默认都是单例，之所以日常很少出问题，是因为大多数写法是**无状态**的——数据都在方法参数与返回值里流转，没有落到成员变量。

### 4.5 有状态单例的四种解法

| 解法 | 写法 | 适用与代价 |
| --- | --- | --- |
| 改为无状态 | 把状态降级为方法内局部变量或参数传递 | 首选，零成本，但要求调用链能带上上下文 |
| ThreadLocal | `ThreadLocal<T>` 存上下文，用后 `remove()` | 适合请求级上下文，必须配对清理，线程池下不清理会串数据 |
| 加锁 | `synchronized`、`ReentrantLock`、`AtomicInteger` | 原子类适合计数；锁会串行化请求，吞吐下降 |
| 改作用域 | `@Scope("prototype")` 或 `@RequestScope` | 用对象隔离替代共享，注意 `prototype` 注入问题 |

`prototype` 注入到单例的正确姿势：

```java
@Service
public class OrderService {

    private final ObjectProvider<ReportTask> taskProvider;

    public OrderService(ObjectProvider<ReportTask> taskProvider) {
        this.taskProvider = taskProvider;
    }

    public void export() {
        // 每次调用都向容器要一个新实例
        ReportTask task = taskProvider.getObject();
        task.run();
    }
}
```

替代方案有两种：方法上加 `@Lookup` 由 Spring 生成子类覆盖该方法；或在 `@Scope` 上设置 `proxyMode = ScopedProxyMode.TARGET_CLASS`，注入的是代理对象，每次调用转发给真实实例。

---

## 五、第三方 Bean 的注册

**本章目录**

- [[#5.1 为什么第三方类的注解不生效]]
- [[#5.2 方案一：Bean 方法手动注册]]
- [[#5.3 方案二：Import 导入]]
- [[#5.4 方案三：扩大组件扫描范围]]
- [[#5.5 五种方案对比]]

### 5.1 为什么第三方类的注解不生效

自己写的类加 `@Component` 就能进容器，引入 jar 后同样的注解却「看不见」，原因有三层：

1. **扫描范围不够**：`@ComponentScan` 默认只扫描主启动类所在包及其子包。第三方 jar 的包名（如 `com.alibaba.druid`）不在其下，注解根本不会被解析
2. **类上本来就没有注解**：多数第三方库不依赖 Spring，类上只有普通构造器，不存在 `@Component`
3. **扫描到也无法定制**：即使能被扫描，也无法指定初始化方法、构造参数、销毁回调

因此第三方 Bean 需要「在容器外注册」，常用三条路：`@Bean` 方法、`@Import`、扩大扫描。

### 5.2 方案一：Bean 方法手动注册

在配置类中用 `@Bean` 方法把对象交给容器，方法返回值即 Bean 实例，方法名默认即 Bean 名。

```java
@Configuration
public class ThirdPartyConfig {

    @Bean
    public DruidDataSource dataSource(DataSourceProperties props) {
        DruidDataSource ds = new DruidDataSource();
        ds.setUrl(props.getUrl());
        ds.setUsername(props.getUsername());
        ds.setMaxActive(20);            // 第三方默认值不适合本项目，显式覆盖
        return ds;
    }
}
```

- 优点：完全可控，能设置任意属性、调用任意初始化方法
- 优点：可用 `@ConditionalOnMissingBean` 做「用户不配就用默认」的兜底
- 缺点：每加一个第三方 Bean 就要写一个方法，数量多时样板代码膨胀

### 5.3 方案二：Import 导入

`@Import` 直接指定要注册进容器的类，绕过扫描范围限制。按参数类型分四种形态：

| 参数类型 | 行为 | 典型用途 |
| --- | --- | --- |
| 普通类（非配置类） | 将该类注册为一个 Bean，Bean 名为全限定类名 | 注册单个第三方类 |
| 配置类（`@Configuration`） | 解析并注册其中所有 `@Bean` | 复用官方或第三方的配置类 |
| `ImportSelector` 实现类 | 调用 `selectImports()`，批量返回类名数组 | **自动配置的核心机制** |
| `ImportBeanDefinitionRegistrar` 实现类 | 拿到 `BeanDefinitionRegistry` 手动注册，可编程控制 Bean 定义 | MyBatis 的 `MapperScannerRegistrar` |

```java
@Configuration
@Import({JdbcTemplate.class, DataSourceConfig.class, MyImportSelector.class})
public class AppConfig {
}
```

`ImportSelector` 的写法：

```java
public class MyImportSelector implements ImportSelector {

    @Override
    public String[] selectImports(AnnotationMetadata importingClassMetadata) {
        // 返回值是类全限定名数组，Spring 会逐个注册为 Bean
        // 可在此读取注解属性或环境变量，实现按需装配
        return new String[]{
                "com.example.thirdparty.MailClient",
                "com.example.thirdparty.SmsClient"
        };
    }
}
```

`ImportBeanDefinitionRegistrar` 的写法要点：实现 `registerBeanDefinitions(AnnotationMetadata, BeanDefinitionRegistry)`，在方法内构造 `BeanDefinition` 并注册，可设置作用域、构造参数、懒加载等，比 `ImportSelector` 更底层。

> [!note] ImportSelector 与 DeferredImportSelector 的区别
> `ImportSelector` 在当前配置类解析过程中立即执行；`DeferredImportSelector` 推迟到**所有** `@Configuration` 解析完成后再执行。Spring Boot 的 `AutoConfigurationImportSelector` 实现的是后者，正是这个「推迟」保证了用户自定义 Bean 先注册、自动配置的 `@ConditionalOnMissingBean` 才能正确判定。

### 5.4 方案三：扩大组件扫描范围

若第三方类本身带 `@Component`，把其包纳入扫描即可：

```java
@SpringBootApplication(scanBasePackages = {"com.example.app", "com.example.thirdparty"})
public class Application {
}
```

代价是扫描范围变大，启动时需解析更多类；且要求第三方类确实带 Spring 注解，大多数库不满足。

### 5.5 五种方案对比

| 方案 | 是否需要第三方类带注解 | 可控性 | 适用场景 |
| --- | --- | --- | --- |
| `@Bean` 方法 | 不需要 | 最高，可设任意属性 | 少量、需精细配置的第三方对象 |
| `@Import(普通类)` | 不需要 | 低，只能注册类本身 | 类无参可构造、无需配置 |
| `@Import(ImportSelector)` | 不需要 | 中，可按条件批量选择 | 框架级批量装配 |
| `@Import(Registrar)` | 不需要 | 高，可操作 BeanDefinition | 需要动态生成 Bean 定义（如扫描接口生成代理） |
| 扩大 `@ComponentScan` | **需要** | 低 | 第三方包已适配 Spring |

---

## 六、条件装配

**本章目录**

- [[#6.1 Conditional 的作用机制]]
- [[#6.2 衍生注解清单]]
- [[#6.3 作用位置与执行时机]]
- [[#6.4 自定义条件]]

### 6.1 Conditional 的作用机制

`@Conditional` 是 Spring 4.0 引入的注解，接受一组 `Condition` 实现类，只有当**全部** `matches()` 返回 `true` 时，被标注的配置类或 `@Bean` 方法才会被注册。

```java
public interface Condition {
    // context 可读环境变量与 BeanFactory，metadata 可读注解属性
    boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata);
}
```

- 判断发生在**容器启动的解析阶段**，而非运行期，因此不影响方法调用性能
- 条件不成立时，该类不会被解析，其内部的 `@Bean`、`@Import`、`@ComponentScan` 全部跳过
- 这就是自动配置「按需生效」的基础：没有对应库，配置类直接不参与装配

### 6.2 衍生注解清单

Spring Boot 在 `@Conditional` 之上封装了一批语义化注解，全部位于 `org.springframework.boot.autoconfigure.condition` 包：

| 注解 | 生效条件 | 自动配置中的典型用途 |
| --- | --- | --- |
| `@ConditionalOnClass` | 类路径存在指定类 | 引了 Redis 依赖才装配 Redis 配置 |
| `@ConditionalOnMissingClass` | 类路径不存在指定类 | 排除冲突实现 |
| `@ConditionalOnBean` | 容器中已有指定 Bean | 依赖前置 Bean 的场景 |
| `@ConditionalOnMissingBean` | 容器中**没有**指定 Bean | 让用户自定义覆盖默认实现 |
| `@ConditionalOnProperty` | 配置项存在且值匹配 | `spring.xxx.enabled=true` 开关 |
| `@ConditionalOnResource` | 类路径存在指定资源文件 | 检测配置文件存在 |
| `@ConditionalOnWebApplication` | 是 Web 应用（可细分 `SERVLET` / `REACTIVE`） | MVC 相关配置仅 Servlet 环境生效 |
| `@ConditionalOnNotWebApplication` | 不是 Web 应用 | 命令行工具场景 |
| `@ConditionalOnSingleCandidate` | 指定类型的 Bean 只有一个或为首选 | 唯一数据源时装配 `JdbcTemplate` |
| `@ConditionalOnExpression` | SpEL 表达式为真 | 复杂组合条件 |
| `@ConditionalOnJava` | JDK 版本满足范围 | 按 JDK 版本启用不同实现 |

常用写法：

```java
@AutoConfiguration
@ConditionalOnClass(RedisTemplate.class)                       // 没有 Redis 依赖就不装配
@ConditionalOnProperty(prefix = "app.cache", name = "enabled",
        havingValue = "true", matchIfMissing = true)            // 默认开启，可关
@EnableConfigurationProperties(CacheProperties.class)
public class AppCacheAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean                                   // 用户自己定义了就用用户的
    public CacheManager cacheManager(CacheProperties props) {
        return new ConcurrentMapCacheManager(props.getNames().toArray(String[]::new));
    }
}
```

`matchIfMissing` 的语义常被误解：配置项**缺失**时是否视为匹配。默认 `false`，即「不配就不生效」。

### 6.3 作用位置与执行时机

`@Conditional` 的 `@Target` 是 `{TYPE, METHOD}`，因此可标注在类与 `@Bean` 方法上：

| 位置 | 效果 | 注意 |
| --- | --- | --- |
| 配置类 / 自动配置类 | 条件不成立则整类跳过 | 最常用，粒度粗、开销小 |
| `@Bean` 方法 | 条件不成立则跳过该 Bean | 粒度细，可对同一类中不同 Bean 分别判断 |
| `@Component` 类 | 条件不成立则不注册 | 需经扫描，条件判断在扫描解析时进行 |

内部实现上，Boot 的条件类继承 `SpringBootCondition`，并实现 `ConfigurationCondition` 的 `getConfigurationPhase()`：

- `PARSE_CONFIGURATION`：在解析配置类阶段判断
- `REGISTER_BEAN`：在注册 Bean 阶段判断（`@ConditionalOnBean` / `@ConditionalOnMissingBean` 属于此类）

两者差异决定顺序敏感度：`@ConditionalOnMissingBean` 依赖容器中**已注册**的 Bean 定义，所以谁的配置类先解析，结果就不同。

> [!warning] Order 问题：条件注解不能跨配置类乱用
> 在普通配置类 A 上写 `@ConditionalOnMissingBean(Xxx)`，而同包下另一个配置类 B 也定义了 `Xxx`，则 A 是否生效取决于 A、B 的解析顺序（由 `@Order`、类名排序、扫描顺序决定），结果不可稳定预期。跨配置类判断只能用 `@AutoConfigureAfter` / `@AutoConfigureBefore` 显式排序，或把判断收敛到同一个配置类内。

### 6.4 自定义条件

当内置注解不够用时，实现 `Condition` 或继承 `SpringBootCondition`：

```java
public class OnUnixCondition implements Condition {

    @Override
    public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
        String os = context.getEnvironment().getProperty("os.name", "");
        return os.toLowerCase().contains("linux");
    }
}

@Configuration
@Conditional(OnUnixCondition.class)
public class LinuxOnlyConfig {
}
```

> [!tip] 条件判断失败要留日志
> 生产环境排查「某功能为什么没生效」，第一手资料是启动时的 `CONDITIONS EVALUATION REPORT`（`--debug` 开启）。自定义条件继承 `SpringBootCondition` 并覆写 `getMatchOutcome()`，可让自定义原因出现在该报告里，比返回裸 boolean 更利于排障。

---

## 七、自动配置原理

**本章目录**

- [[#7.1 SpringBootApplication 拆解]]
- [[#7.2 候选配置类的加载链路]]
- [[#7.3 自动配置类的三个要素]]
- [[#7.4 完整流程]]
- [[#7.5 用户配置为何能覆盖自动配置]]

### 7.1 SpringBootApplication 拆解

```java
@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
```

`@SpringBootApplication` 是三个注解的组合：

| 组成 | 本质 | 作用 |
| --- | --- | --- |
| `@SpringBootConfiguration` | 标注为 `@Configuration` | 声明主类是一个配置类 |
| `@EnableAutoConfiguration` | 组合注解 | 触发自动配置 |
| `@ComponentScan` | 组件扫描 | 扫描主类所在包及子包 |

`@EnableAutoConfiguration` 内部又由两部分构成：

```java
@AutoConfigurationPackage                                   // 记录主类所在包，供 JPA/MyBatis 等扫描实体与 Mapper
@Import(AutoConfigurationImportSelector.class)              // 导入自动配置的「选择器」
public @interface EnableAutoConfiguration {
}
```

`@AutoConfigurationPackage` 通过 `AutoConfigurationPackages.Registrar` 把主类包名注册进容器，`@EntityScan`、`@MapperScan` 未显式指定包时会回退到它。

### 7.2 候选配置类的加载链路

`AutoConfigurationImportSelector` 实现了 `DeferredImportSelector`，其 `selectImports()` 最终走这条链路：

1. `getAutoConfigurationEntry()`：读取注解属性，取出 `exclude`、`excludeName`
2. `getCandidateConfigurations()`：调用 `ImportCandidates.load(AutoConfiguration.class, classLoader)`
3. 该调用读取类路径下全部 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` 文件，每行一个自动配置类全限定名
4. 去重 → 排除（`exclude` 与 `spring.autoconfigure.exclude`）→ 条件过滤（`AutoConfigurationImportFilter`，如 `OnClassCondition` 先按类名比对，避免加载不存在的类）→ 触发 `AutoConfigurationImportEvent` → 返回最终类名数组

`spring-boot-autoconfigure` 包内的清单文件形如：

```text
org.springframework.boot.autoconfigure.web.servlet.WebMvcAutoConfiguration
org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration
org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration
```

> [!warning] Spring Boot 3 不再读 spring.factories
> 2.7 起引入 `AutoConfiguration.imports` 并在 `spring.factories` 中标记该类键为废弃，3.0 彻底移除。为 Boot 2 写的自定义 starter 若只配了 `spring.factories`，在 3.x 中自动配置会**静默失效**——不报错，只是 Bean 不存在。

### 7.3 自动配置类的三个要素

每个自动配置类都是一份「带条件的配置模板」，标准结构包含三部分：

| 要素 | 写法 | 作用 |
| --- | --- | --- |
| 类级条件 | `@AutoConfiguration` + `@ConditionalOnClass` | 决定整份配置是否参与 |
| 属性绑定 | `@EnableConfigurationProperties(XxxProperties.class)` | 把 `xxx.*` 配置绑定成强类型对象 |
| Bean 兜底 | `@Bean` + `@ConditionalOnMissingBean` | 用户没定义时才提供默认实现 |

```java
@AutoConfiguration                                          // 等价于 @Configuration(proxyBeanMethods = false)，且要求写入 imports 文件
@ConditionalOnClass(RedisTemplate.class)
@EnableConfigurationProperties(RedisProperties.class)
public class RedisAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(name = "redisTemplate")
    public RedisTemplate<Object, Object> redisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<Object, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);
        return template;
    }
}
```

`@AutoConfiguration` 与 `@Configuration` 的差别：前者隐含 `proxyBeanMethods = false`（配置类不再被 CGLIB 代理，`@Bean` 方法间调用不再拦截，启动更快），并且必须出现在 `imports` 清单中才会被加载。`@AutoConfiguration` 还支持 `after` / `before` 属性做排序。

### 7.4 完整流程

```mermaid
flowchart TD
    A["SpringApplication.run()"] --> B["解析主类上的 @SpringBootApplication"]
    B --> C["@ComponentScan 扫描本项目 Bean"]
    B --> D["@EnableAutoConfiguration"]
    D --> E["@Import(AutoConfigurationImportSelector)"]
    E --> F["读取 AutoConfiguration.imports 清单"]
    F --> G["去重 / 排除 / 条件过滤"]
    G --> H{"类级条件是否成立"}
    H -->|否| I["整类跳过"]
    H -->|是| J["注册 @Bean，@ConditionalOnMissingBean 兜底"]
    J --> K["@EnableConfigurationProperties 绑定 xxx.* 配置"]
    K --> L["容器就绪"]
    C --> L
```

关键点在于 `DeferredImportSelector` 带来的时序：**本项目 Bean 先全部注册完，自动配置最后执行**，因此 `@ConditionalOnMissingBean` 看到的是「用户已注册的完整视图」。

### 7.5 用户配置为何能覆盖自动配置

三层保障：

1. 时序：自动配置延迟到最后执行，用户的 Bean 已就位
2. 条件：自动配置的 `@Bean` 普遍带 `@ConditionalOnMissingBean`，用户一旦定义同名同类型 Bean，默认实现自动让位
3. 配置：`@ConditionalOnProperty` 提供开关，`spring.autoconfigure.exclude` 可整类排除

```properties
# 整类排除某个自动配置
spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration
```

```java
// 注解方式排除
@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)
```

---

## 八、自定义 starter

**本章目录**

- [[#8.1 命名规范]]
- [[#8.2 两个模块的职责划分]]
- [[#8.3 autoconfigure 模块的实现]]
- [[#8.4 starter 模块的实现]]
- [[#8.5 使用者只需引一个依赖]]
- [[#8.6 验证与调试]]

### 8.1 命名规范

| 提供方 | 命名格式 | 示例 |
| --- | --- | --- |
| 官方 | `spring-boot-starter-{技术}` | `spring-boot-starter-web` |
| 第三方 / 自研 | `{技术}-spring-boot-starter` | `my-cache-spring-boot-starter` |

命名的作用是让使用者一眼分辨归属，避免与官方 starter 混淆。

### 8.2 两个模块的职责划分

```mermaid
flowchart LR
    A["my-cache-spring-boot-starter<br/>仅 pom，聚合依赖"] --> B["my-cache-spring-boot-autoconfigure<br/>自动配置类 + 属性类 + imports 清单"]
    A --> C["my-cache<br/>第三方功能库"]
    B -.->|optional 依赖| C
    D["使用者项目"] -->|只引 starter| A
```

| 模块 | 内容 | 依赖关系 |
| --- | --- | --- |
| `xxx-spring-boot-autoconfigure` | `XxxAutoConfiguration`、`XxxProperties`、`META-INF/spring/...AutoConfiguration.imports` | 依赖功能库，且标为 `optional` |
| `xxx-spring-boot-starter` | 仅 `pom.xml` | 依赖 autoconfigure 与功能库 |

**为什么必须拆成两个模块**：

- starter 定位是「依赖聚合」，不应含代码；autoconfigure 定位是「装配逻辑」，可被单独引入
- autoconfigure 中对功能库的依赖设为 `optional`，使用者才能自行决定版本，`@ConditionalOnClass` 也才有意义（类不存在就不装配）
- 使用者若已自行管理功能库版本，可以只引 autoconfigure，避免 starter 强推版本

### 8.3 autoconfigure 模块的实现

**第一步：属性类**

```java
@ConfigurationProperties(prefix = "my.cache")
public class MyCacheProperties {

    /** 是否启用，默认启用 */
    private boolean enabled = true;

    /** 缓存名称列表 */
    private List<String> names = new ArrayList<>();

    /** 过期时间，支持 30s、5m 这类写法 */
    private Duration ttl = Duration.ofMinutes(10);

    // getter / setter 省略
}
```

- 前缀用小写加连字符，避免与官方 `spring.*` 冲突
- 用 `Duration`、`DataSize` 而非 `long`，可读性更好且支持单位后缀
- 配置元数据由注解处理器生成，IDEA 中能自动补全并显示注释

**第二步：自动配置类**

```java
@AutoConfiguration                                              // 3.x 推荐，隐含 proxyBeanMethods = false
@ConditionalOnClass(CacheClient.class)                          // 功能库不在类路径则不生效
@ConditionalOnProperty(prefix = "my.cache", name = "enabled", matchIfMissing = true)
@EnableConfigurationProperties(MyCacheProperties.class)
public class MyCacheAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean                                  // 用户自定义优先
    public CacheClient cacheClient(MyCacheProperties props) {
        return new CacheClient(props.getNames(), props.getTtl());
    }
}
```

**第三步：注册清单**

文件路径必须是 `src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`，内容为一行一个全限定类名：

```text
com.example.cache.autoconfigure.MyCacheAutoConfiguration
```

```text
my-cache-spring-boot-autoconfigure/
└── src/main/
    ├── java/com/example/cache/autoconfigure/
    │   ├── MyCacheAutoConfiguration.java
    │   └── MyCacheProperties.java
    └── resources/META-INF/
        ├── spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
        └── additional-spring-configuration-metadata.json
```

**第四步：autoconfigure 模块的 pom**

```xml
<dependency>
    <groupId>com.example</groupId>
    <artifactId>my-cache</artifactId>
    <version>1.0.0</version>
    <optional>true</optional>       <!-- 关键：不强加给使用者 -->
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-autoconfigure</artifactId>
    <optional>true</optional>
</dependency>
```

编译期还需要 `spring-boot-configuration-processor`（`provided` 范围），用于生成配置元数据。

### 8.4 starter 模块的实现

starter 只有一个 `pom.xml`，不含任何 Java 类：

```xml
<project>
    <artifactId>my-cache-spring-boot-starter</artifactId>
    <dependencies>
        <dependency>
            <groupId>com.example</groupId>
            <artifactId>my-cache-spring-boot-autoconfigure</artifactId>
            <version>1.0.0</version>
        </dependency>
        <dependency>
            <groupId>com.example</groupId>
            <artifactId>my-cache</artifactId>
            <version>1.0.0</version>
        </dependency>
    </dependencies>
</project>
```

### 8.5 使用者只需引一个依赖

```xml
<dependency>
    <groupId>com.example</groupId>
    <artifactId>my-cache-spring-boot-starter</artifactId>
    <version>1.0.0</version>
</dependency>
```

```yaml
# application.yml
my:
  cache:
    names:
      - user
      - order
    ttl: 5m
```

```java
@Service
public class UserService {

    private final CacheClient cacheClient;

    public UserService(CacheClient cacheClient) {    // 直接用，无需任何配置类
        this.cacheClient = cacheClient;
    }
}
```

使用者的心智负担只有两件事：引依赖、改配置。装配逻辑全部由 starter 承担，这正是「起步依赖 + 自动配置」的完整闭环。

### 8.6 验证与调试

| 手段 | 操作 | 判断依据 |
| --- | --- | --- |
| 启动报告 | `--debug` 启动 | CONDITIONS EVALUATION REPORT 中能看到 `MyCacheAutoConfiguration matched` |
| Actuator | `/actuator/conditions` | 需先引入 `spring-boot-starter-actuator` 并暴露端点 |
| 直接取 Bean | `context.getBean(CacheClient.class)` | 抛 `NoSuchBeanDefinitionException` 说明未装配 |
| 依赖树 | `mvn dependency:tree` | 确认功能库版本与来源 |

> [!tip] 排查顺序：先看条件，再看绑定
> 自动配置不生效，九成是条件不满足。按 `@ConditionalOnClass`（依赖是否引入）→ `@ConditionalOnProperty`（开关是否被关）→ `@ConditionalOnMissingBean`（是否已被他人定义）→ imports 文件路径（Boot 3 是否漏配）逐层核对，比逐个断点高效。

---

## 九、易错点清单

| 现象 | 根因 | 排查与解决 |
| --- | --- | --- |
| `application.properties` 里改了值却不生效 | `application-{profile}.yml` 优先级更高 | 逐个文件搜索同名 key，或用 `/actuator/env` 看来源 |
| properties 与 yml 同时存在，值不是预期的 | properties 优先级高于 yml | 同一位置只保留一种格式 |
| `-Dkey=value` 未生效 | 命令行 `--key=value` 优先级更高；或 key 拼写与宽松绑定不匹配 | 统一启动方式，`@ConfigurationProperties` 支持宽松绑定，`@Value` 不支持 |
| `@Value` 读 yml 值报占位符解析失败 | 缩进错误导致 key 层级不对，或使用了 `@Value` 不支持的写法 | 改用 `@ConfigurationProperties`，或核对缩进 |
| 单例 Service 的计数在多请求下丢数 | 成员变量被并发修改 | 改局部变量 / `AtomicInteger` / ThreadLocal |
| `prototype` Bean 注入到单例后始终是同一个 | 注入只发生一次 | `ObjectProvider`、`@Lookup` 或 scoped proxy |
| 异步线程里取 `request` 作用域 Bean 报错 | 请求上下文未传播 | 提前取出数据传参，或 `RequestContextHolder` 手动设置 |
| 第三方 `@Component` 不生效 | 不在扫描包内 | `@Bean` / `@Import` / `scanBasePackages` |
| `@ConditionalOnMissingBean` 判定异常 | 配置类解析顺序不定 | 收敛到同一配置类，或用 `@AutoConfigureAfter` |
| Boot 3 中自定义 starter 静默不生效 | 只配了 `spring.factories` | 改用 `AutoConfiguration.imports` 清单 |
| `@AutoConfiguration` 类未生效 | 类未写入 imports 清单 | 该注解本身不触发加载，只标记「可被清单加载」 |
| 配置类中 `@Bean` 方法互相调用拿到新对象 | 自动配置类默认 `proxyBeanMethods = false` | 把依赖改为方法参数注入，而非方法内互调 |

---

## 十、速查表与自测

**本章目录**

- [[#10.1 核心结论速查]]
- [[#10.2 自测问题]]

### 10.1 核心结论速查

| 主题 | 一句话记忆 |
| --- | --- |
| SpringBoot 定位 | Spring 的脚手架层，核心是起步依赖 + 自动配置 |
| starter 本质 | 只有 pom 的依赖聚合模块，版本由父 POM 锁定 |
| 配置格式优先级 | `properties` > `yml` > `yaml`，同目录下高者胜 |
| 属性源首位 | 命令行参数 > 系统属性 > 环境变量 > 配置文件 |
| 文件位置优先 | `file:./config/` > `file:./` > `classpath:/config/` > `classpath:/` |
| profile 配置 | `application-{profile}.*` 优先于 `application.*` |
| 默认作用域 | `singleton`，容器启动时预实例化 |
| 单例线程安全 | Spring 不保证，取决于是否有可变共享状态 |
| 第三方 Bean 注册 | `@Bean` / `@Import` / 扩大扫描，首选 `@Bean` |
| `@Import` 四形态 | 普通类、配置类、`ImportSelector`、`ImportBeanDefinitionRegistrar` |
| 条件装配时机 | 容器启动解析期判断，非运行期 |
| 自动配置加载源 | `META-INF/spring/...AutoConfiguration.imports`（Boot 3） |
| 覆盖自动配置的三层 | 时序（Deferred）、条件（OnMissingBean）、开关（exclude / property） |
| starter 拆分 | starter 聚合依赖，autoconfigure 承载装配逻辑 |
| 自定义 starter 四件套 | 属性类、自动配置类、imports 清单、starter pom |

### 10.2 自测问题

1. `@SpringBootApplication` 由哪三个注解组成，各自解决什么问题？
2. 为什么 `@AutoConfiguration` 修饰的类必须写入 imports 清单才会生效？
3. Spring Boot 2 与 3 在自动配置注册机制上的差异是什么，升级时容易踩什么坑？
4. `application.properties` 与 `application-dev.yml` 同时存在，最终用哪个值？为什么？
5. 命令行参数与 `-D` 系统属性哪个优先级高？
6. 单例 Bean 默认在什么时机实例化？`@Lazy` 会带来什么副作用？
7. Spring 能保证单例 Bean 线程安全吗？请给出三种让有状态单例变安全的做法。
8. `prototype` Bean 注入到单例中为什么变成「事实上的单例」？两种修正手段是什么？
9. 第三方 jar 中的类加了 `@Component` 却不生效，列出至少三种原因与对应解法。
10. `ImportSelector` 与 `DeferredImportSelector` 的差别是什么？后者对 `@ConditionalOnMissingBean` 有何意义？
11. `@ConditionalOnMissingBean` 与 `@ConditionalOnBean` 属于哪个判断阶段？为什么对配置类的解析顺序敏感？
12. 自定义 starter 为何要拆成 starter 与 autoconfigure 两个模块？`optional` 依赖起什么作用？
