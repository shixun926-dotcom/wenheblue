## 目录

- [[#一、一句话理解]]
- [[#二、普通对象 vs Spring Bean]]
- [[#三、为什么叫 Bean]]
- [[#四、创建 Bean 的常用注解]]
    - [[#1. @Component]]
    - [[#2. @Service]]
    - [[#3. @Controller / @RestController]]
    - [[#4. @Repository]]
    - [[#四种 Bean 注解对比]]
- [[#五、@Bean 注解]]
    - [[#@Component 与 @Bean 的区别]]
- [[#六、Bean 的作用域（补充）]]
- [[#七、Bean 的生命周期（补充）]]
- [[#八、核心关系图]]
- [[#九、面试速记（补充）]]

---

## 一、一句话理解

**Bean = 交给 Spring 容器管理的 Java 对象。**

Bean 本身还是普通的 Java 对象，区别只在于：它的**创建、装配、销毁**全部交给 Spring 容器来完成，而不是你自己 `new`。

---

## 二、普通对象 vs Spring Bean

普通 Java 对象：

```java
UserService userService = new UserService();
```

这个对象是你自己 `new` 出来的，**由你管理**它的整个生命周期。

Spring Bean：

```java
@Component
public class UserService { }
```

Spring 启动后会自动扫描、创建 `UserService` 对象，并放进 Spring IoC 容器；之后你需要的时候，Spring 再把对象交给你：

```java
@Autowired
private UserService userService;
```

对比总结：


|对比项|普通对象|Spring Bean|
|---|---|---|---|
|谁创建|自己 `new`|Spring 创建|
|谁管理|自己管理|Spring 管理|
|谁注入|手动赋值|Spring 自动注入|
|谁销毁|自己销毁 / GC|Spring 销毁|
|使用方式|直接调用|`@Autowired` 注入|

---

## 三、为什么叫 Bean

---

## 三、为什么叫 Bean

Bean 本质上还是一个**普通 Java 对象**，只是被 Spring "接管"了。

```java
public class UserService {

    public void login() {
        System.out.println("用户登录");
    }
}
```

- 如果你写 `UserService userService = new UserService();` → 它就是**普通对象**。
- 如果给它加上 `@Component`，Spring 扫描到后会把它注册到 IoC 容器 → 它就成了 **Bean**。

Spring IoC 容器里通常放着的这些被管理的对象，都可以叫 Bean：

```
Spring IoC 容器
┌───────────────────────────┐
│                           │
│  UserService 对象         │
│  UserController 对象      │
│  UserMapper 对象          │
│  RedisTemplate 对象       │
│  DataSource 对象          │
│                           │
└───────────────────────────┘
```

---

## 四、创建 Bean 的常用注解

### 1. @Component

最基础的 Bean，加在类上，Spring 扫描后自动注册：

```java
@Component
public class UserService { }
```

### 2. @Service

本质是 `@Component` 的**特化注解**，语义上用于**业务层**：

```java
@Service
public class UserService { }
```

### 3. @Controller / @RestController

用于**控制层**，处理请求：

```java
@Controller
public class UserController { }
```

### 4. @Repository

用于 **DAO / 数据访问层**，同时能把持久层抛出的异常转换成 Spring 的数据访问异常：

```java
@Repository
public class UserDao { }
```

四者关系可以记成：

```
@Component
   ├── @Service       → Service 层
   ├── @Controller    → Controller 层
   └── @Repository    → DAO 层
```

###  四种 Bean 注解对比

|注解|语义|常用层|
|---|---|---|
|`@Component`|通用组件|任意|
|`@Service`|业务组件|Service|
|`@Controller` / `@RestController`|控制器|Controller|
|`@Repository`|数据访问组件|DAO|

> 四个注解最终目标一致：**让 Spring 发现并管理该对象**。分层使用只是为了语义清晰。
---

## 五、@Bean 注解

`@Bean` 写在**方法**上，通常配合 `@Configuration` 使用：

```java
@Configuration
public class MyConfig {

    @Bean
    public UserService userService() {
        return new UserService();
    }
}
```

含义是：**把这个方法返回的对象交给 Spring 管理**。

```java
@Bean
public UserService userService() {
    return new UserService();
}
```

相当于告诉 Spring：

> 帮我把 `new UserService()` 创建出来，然后放进你的 IoC 容器里。

### @Component 与 @Bean 的区别

|对比项|@Component|@Bean|
|---|---|---|---|
|作用位置|类上|方法上||
|生效方式|组件扫描自动注册|在 `@Configuration` 类中手动声明||
|适用对象|**自己写的类**|**第三方库的类**（无法改源码加注解）||
|灵活性|一般，取决于类本身|高，可在方法中做复杂逻辑||
|常见搭配|`@ComponentScan`|`@Configuration`||

简单记：

- **自己写的类** → 加 `@Component`（或其衍生注解）
- **第三方的类** → 用 `@Bean` 方法手动注册

---

## 六、Bean 的作用域（补充）

通过 `@Scope` 可以指定 Bean 的作用域，Spring 支持以下 6 种：

|作用域|说明|
|---|---|---|
|`singleton`|**默认**。整个容器中只有一个实例||
|`prototype`|每次获取都创建一个新实例||
|`request`|每个 HTTP 请求一个实例（Web 环境）||
|`session`|每个 HTTP Session 一个实例（Web 环境）||
|`application`|每个 ServletContext 一个实例（Web 环境）||
|`websocket`|每个 WebSocket 会话一个实例||

```java
@Component
@Scope("prototype")
public class UserService { }
```

> 面试高频：默认单例的 Bean 如果持有可变状态，可能引发**线程安全问题**，此时应考虑改为 `prototype` 或避免共享可变字段。

---

## 七、Bean 的生命周期（补充）

Spring 容器中 Bean 的生命周期大致分为 5 个阶段：

1. **实例化**：调用构造方法创建对象
2. **属性赋值 / 依赖注入**：注入 `@Autowired` 的依赖
3. **初始化**：
    - `@PostConstruct` 注解的方法
    - `InitializingBean.afterPropertiesSet()`
    - `@Bean(initMethod = "...")`
4. **使用**：Bean 就绪，被业务代码使用
5. **销毁**：
    - `@PreDestroy` 注解的方法
    - `DisposableBean.destroy()`
    - `@Bean(destroyMethod = "...")`

> 单例 Bean 的销毁由容器关闭时触发；`prototype` Bean 销毁不由 Spring 管理。

---

## 八、核心关系图

```
                 Spring IoC 容器
                       │
              ┌────────┴────────┐
              │                 │
         创建 Bean          管理 Bean
              │                 │
              └────────┬────────┘
                       ↓
              业务代码直接使用
                       ↓
                 @Autowired
```

---

## 九、面试速记（补充）

- **Bean 是什么？** 被 Spring IoC 容器管理的对象。
- **Bean 和普通对象的区别？** 创建、装配、销毁的控制权交给了 Spring。
- **@Component 和 @Bean 的区别？** 前者加在类上靠扫描，后者加在方法上手写注册，常用于第三方类。
- **Bean 默认作用域？** `singleton`（单例）。
- **依赖注入的三种方式？**
    - 构造器注入（**推荐**，能保证依赖不可变、不为 null）
    - Setter 注入
    - 字段注入（`@Autowired` 直接注在字段上，写法简洁但不利于测试）
- **为什么建议用构造器注入？** 依赖明确、便于单元测试、避免循环依赖隐患。

---

**总结**：以后看到 Bean 不要想得太复杂。Bean 本质上就是对象，只不过它的"所有权和生命周期管理"交给了 Spring。这也是学习 **Spring IoC → DI → @Autowired → @Component → @Bean → AOP → @Transactional** 的核心起点。