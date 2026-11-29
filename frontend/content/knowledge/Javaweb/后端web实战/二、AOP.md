# Spring AOP

## 目录

- [[#一、AOP 解决了什么问题]]
    - [[#1.1 典型场景]]
    - [[#1.2 OOP 与 AOP 的分工]]
- [[#二、AOP 开发步骤]]
    - [[#2.1 引入依赖]]
    - [[#2.2 四步落地]]
- [[#三、AOP 核心概念]]
- [[#四、AOP 执行流程与动态代理]]
    - [[#4.1 完整执行流程]]
    - [[#4.2 两种动态代理]]
- [[#五、通知类型（进阶）]]
    - [[#5.1 五种通知与执行时机]]
    - [[#5.2 实际执行顺序]]
    - [[#5.3 代码示例]]
- [[#六、环绕通知的三个硬性要求]]
- [[#七、通知顺序]]
    - [[#7.1 默认规则]]
    - [[#7.2 用 `@Order` 显式控制|7.2 用 @Order 显式控制]]
- [[#八、切入点表达式]]
    - [[#8.1 `execution`：按方法签名匹配|8.1 execution：按方法签名匹配]]
    - [[#8.2 `@annotation`：按注解匹配|8.2 @annotation：按注解匹配]]
    - [[#8.3 `@Pointcut` 抽取复用|8.3 @Pointcut 抽取复用]]
- [[#九、连接点信息获取]]
    - [[#9.1 `JoinPoint` 常用 API|9.1 JoinPoint 常用 API]]
    - [[#9.2 `ProceedingJoinPoint`|9.2 ProceedingJoinPoint]]
- [[#十、完整案例：自定义注解 + 耗时统计]]
- [[#十一、易错点清单]]
- [[#十二、小结]]
- [[#十三、ThreadLocal（延伸）]]
    - [[#13.1 是什么]]
    - [[#13.2 内部结构]]
    - [[#13.3 与 AOP 的三类配合]]
    - [[#13.4 生命周期：谁 set、谁 remove]]
    - [[#13.5 完整实现]]
    - [[#13.6 五个高频坑]]
    - [[#13.7 小结]]

---


> **核心定义**：AOP（Aspect Oriented Programming，面向切面编程）——**面向特定方法编程**。
> 在不修改原始业务代码的前提下，通过代理对象在指定方法的前后"织入"额外逻辑。

---

## 一、AOP 解决了什么问题

### 1.1 典型场景

| 场景 | 说明 |
|---|---|
| **耗时统计** | 部分业务方法运行较慢，需要定位执行耗时较长的方法 |
| 操作日志 | 记录谁在什么时间调用了哪个方法、参数是什么 |
| 权限校验 | 调用方法前统一校验登录态与权限 |
| 事务管理 | 方法执行前开启事务，异常时回滚 |
| 限流 / 幂等 | 对特定方法做访问频率控制与重复提交拦截 |

**共性**：这些逻辑不属于业务本身，却散布在大量方法中，造成**重复代码**与**高耦合**。AOP 把它们抽成「切面」，统一织入。

### 1.2 OOP 与 AOP 的分工

| 维度 | OOP | AOP |
|---|---|---|
| 核心单位 | 类 / 对象 | 切面（Aspect） |
| 关注方向 | 纵向：按业务划分模块 | 横向：抽取横切关注点 |
| 关系 | 基础编程范式 | OOP 的补充，**不是替代** |

> **一句话记忆**：OOP 管"业务怎么分层"，AOP 管"公共逻辑怎么不重复写"。

---

## 二、AOP 开发步骤

### 2.1 引入依赖

```xml
<!-- pom.xml -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-aop</artifactId>
</dependency>
```

> 若已引入 `spring-boot-starter-web`，AOP 会被传递依赖带入；但显式声明依赖更规范，也避免后续裁剪 web starter 时意外失效。

### 2.2 四步落地

1. **引依赖**：`spring-boot-starter-aop`
2. **定义切面类**：类上加 `@Aspect` + `@Component`（交给 IOC 容器管理）
3. **声明切入点**：`@Pointcut` 抽取表达式，或直接在通知注解中写表达式
4. **编写通知方法**：`@Around` / `@Before` / `@After` / `@AfterReturning` / `@AfterThrowing`

```java
@Slf4j
@Aspect          // 标识为切面类
@Component       // 交给 Spring 容器管理（必须）
public class TimeAspect {

    // 切入点：匹配 service 包下所有类的所有方法
    @Pointcut("execution(* com.example.service.*.*(..))")
    public void pt() {}

    @Around("pt()")
    public Object recordTime(ProceedingJoinPoint pjp) throws Throwable {
        long begin = System.currentTimeMillis();
        try {
            return pjp.proceed();              // 必须调用，否则目标方法不执行
        } finally {
            long cost = System.currentTimeMillis() - begin;
            log.info("{}.{} 耗时 {} ms",
                    pjp.getTarget().getClass().getSimpleName(),
                    pjp.getSignature().getName(), cost);
        }
    }
}
```

---

## 三、AOP 核心概念

| 概念 | 英文 | 含义 | 举例 |
|---|---|---|---|
| **连接点** | JoinPoint | 程序中**可以被增强**的点；Spring AOP 中即**方法的执行** | `UserService.list()` 的执行 |
| **通知** | Advice | 增强的**逻辑内容** + **执行时机**（做什么、什么时候做） | 记录耗时、打印日志 |
| **切入点** | Pointcut | **真正被增强**的连接点，由表达式匹配确定 | `execution(* com.example.service.*.*(..))` |
| **切面** | Aspect | **切入点 + 通知**，描述"在哪里、做什么" | `TimeAspect` |
| **目标对象** | Target | 被代理的原始对象，承载核心业务逻辑 | `UserServiceImpl` 实例 |

**三者关系**：

```text
切面 Aspect = 切入点 Pointcut + 通知 Advice
连接点 JoinPoint ⊇ 切入点 Pointcut   （切入点是"被选中的"连接点）
```

> [!tip] 面试常用表述
> 连接点是"候选集合"，切入点是"筛选条件命中的子集"，通知是"命中后执行的动作"，切面是"这套规则的封装"。

---

## 四、AOP 执行流程与动态代理

### 4.1 完整执行流程

```mermaid
flowchart TD
    A[IOC 容器启动] --> B[扫描 @Aspect 切面类]
    B --> C[解析切入点表达式]
    C --> D{目标 Bean 的方法<br/>是否匹配切入点}
    D -- 否 --> E[注入原始对象]
    D -- 是 --> F[生成代理对象 Proxy]
    F --> G[调用方实际调用代理对象]
    G --> H[通知链环绕目标方法执行]
    H --> I[返回结果给调用方]
```

**要点**：调用方拿到的是**代理对象**，`@Autowired` 注入的也始终是代理对象；在切面类内部 `this` 调用不会经过代理（这也是同类方法自调用失效的根因）。

### 4.2 两种动态代理

| 代理方式 | 原理 | 前提条件 | 特点 |
|---|---|---|---|
| **JDK 动态代理** | 基于**接口**，生成实现目标接口的代理类 | 目标对象**必须实现接口** | 只能增强接口中声明的方法 |
| **CGLIB 动态代理** | 基于**继承**，生成目标类的子类 | 目标类**不能被 final 修饰**，方法不能 `final` / `private` | 无需接口，可增强类中所有可覆盖方法 |

**Spring Boot 的选择策略**：

- **Spring Boot 2.x / 3.x 默认使用 CGLIB**（`spring.aop.proxy-target-class` 默认 `true`）；
- 传统 Spring 的规则是"有接口用 JDK，无接口用 CGLIB"；
- 如需恢复 JDK 优先，可配置：

```yaml
spring:
  aop:
    proxy-target-class: false
```

---

## 五、通知类型（进阶）

### 5.1 五种通知与执行时机

| 通知类型 | 注解 | 执行时机 | 能否控制目标方法 | 能否获取返回值 |
|---|---|---|---|---|
| 环绕通知 | `@Around` | 目标方法**前后**均可增强 | ✅ 可决定是否调用 `proceed()` | ✅ |
| 前置通知 | `@Before` | 目标方法执行**前** | ❌ | ❌ |
| 后置通知 | `@After` | 目标方法执行**完毕后**，无论是否异常（类似 `finally`） | ❌ | ❌ |
| 返回后通知 | `@AfterReturning` | 目标方法**正常返回**后 | ❌ | ✅ 通过 `returning` 属性 |
| 异常后通知 | `@AfterThrowing` | 目标方法**抛出异常**后 | ❌ | ❌ 通过 `throwing` 属性拿异常 |

### 5.2 实际执行顺序

```text
@Around 前半段
  └─ @Before
       └─ 目标方法
            ├─ 正常返回 → @AfterReturning
            └─ 抛出异常 → @AfterThrowing
  └─ @After
@Around 后半段（返回结果 / 抛出异常）
```

> [!warning] 常见误解
> `@After` 与 `@AfterReturning` 名字相近但语义不同：前者必然执行（finally 语义），后者仅在**正常返回**时执行。

### 5.3 代码示例

```java
@Slf4j
@Aspect
@Component
public class AdviceDemo {

    @Pointcut("execution(* com.example.service.UserService.*(..))")
    public void pt() {}

    @Before("pt()")
    public void before(JoinPoint jp) {
        log.info("@Before → {}", jp.getSignature());
    }

    @After("pt()")
    public void after(JoinPoint jp) {
        log.info("@After → {}", jp.getSignature());
    }

    @AfterReturning(pointcut = "pt()", returning = "result")
    public void afterReturning(JoinPoint jp, Object result) {
        log.info("@AfterReturning → 返回值 = {}", result);
    }

    @AfterThrowing(pointcut = "pt()", throwing = "e")
    public void afterThrowing(JoinPoint jp, Exception e) {
        log.error("@AfterThrowing → 异常 = {}", e.getMessage());
    }
}
```

---

## 六、环绕通知的三个硬性要求

`@Around` 是唯一能"包住"目标方法的通知，也是最容易写错的一种：

1. **必须调用 `ProceedingJoinPoint.proceed()`**，否则原始方法不会执行；
2. **返回值必须声明为 `Object` 并 `return`**，否则调用方拿到 `null`；
3. **方法需声明 `throws Throwable`**（或在内部 try-catch），因为 `proceed()` 抛出的是受检异常。

```java
@Around("pt()")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    Object result = pjp.proceed();   // ① 执行目标方法
    return result;                   // ② 必须返回
}
```

**典型错误对照**：

| 写法 | 后果 |
|---|---|
| 未调用 `proceed()` | 目标方法完全不执行，业务"静默失效" |
| 返回 `void` | 编译不通过 |
| 忘记 `return` | 调用方得到 `null`，引发 NPE |
| 捕获异常后不重抛 | 异常被吞，事务回滚失效 |

---

## 七、通知顺序

### 7.1 默认规则

不同切面类之间的执行顺序，**默认按切面类名（Bean 名称）的字母顺序排列**（如 `AAspect` 先于 `BAspect`）。

> 依赖类名字母序是不可控的隐性耦合，生产环境应显式指定顺序。

### 7.2 用 `@Order` 显式控制

```java
@Aspect
@Component
@Order(1)   // 数字越小，优先级越高
public class FirstAspect { }

@Aspect
@Component
@Order(2)
public class SecondAspect { }
```

**方向性规则（易错点）**：

| 位置 | 顺序 |
|---|---|
| 目标方法**之前**的通知 | `@Order` 值**小的先执行**（正序） |
| 目标方法**之后**的通知 | `@Order` 值**小的后执行**（倒序） |

即形成"先进后出"的**栈式结构**：

```text
FirstAspect(@Order=1) → 前
  SecondAspect(@Order=2) → 前
    目标方法
  SecondAspect(@Order=2) → 后
FirstAspect(@Order=1) → 后
```

---

## 八、切入点表达式

### 8.1 `execution`：按方法签名匹配

**语法**：

```text
execution([访问修饰符] 返回值类型 [包名.类名.]方法名(参数列表) [throws 异常])
```

**通配符**：

| 符号 | 含义 |
|---|---|
| `*` | 匹配任意**一个**返回值 / 包名 / 类名 / 方法名 / 一个参数 |
| `..` | 匹配**任意个**参数，或**任意层级**的包 |

**常用写法**：

| 表达式 | 含义 |
|---|---|
| `execution(void com.example.service.UserService.save())` | 精确匹配无参 `save()` |
| `execution(* com.example.service.*.*(..))` | service 包下所有类的所有方法 |
| `execution(* com.example.service..*.*(..))` | service 包**及其子包**下所有方法 |
| `execution(public * com.example.service.UserService.*(..))` | 指定 public 修饰符 |
| `execution(* com.example.service.*.find*(..))` | 方法名以 `find` 开头 |
| `execution(* com.example..*(..))` | com.example 下所有层级的所有方法（范围过大，慎用） |

> [!warning] 匹配范围过大
> `execution(* *(..))` 会把 Controller、Mapper、甚至 Spring 内部 Bean 全部代理，导致启动变慢、日志爆炸、事务/序列化异常。务必限定到包与类。

### 8.2 `@annotation`：按注解匹配

适合"只想增强被标注的方法"的场景，粒度比 `execution` 更精确、语义更清晰。

```java
// ① 自定义注解（必须保留到运行期）
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)   // 关键：RUNTIME 才能被 AOP 读取
public @interface LogRecord {
    String value() default "";
}

// ② 业务方法标注
@Service
public class OrderServiceImpl {
    @LogRecord("下单")
    public void createOrder(Long userId) { /* ... */ }
}

// ③ 切面匹配注解（写注解的全限定名）
@Around("@annotation(com.example.annotation.LogRecord)")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    return pjp.proceed();
}
```

### 8.3 `@Pointcut` 抽取复用

```java
@Pointcut("execution(* com.example.service.*.*(..))")
public void ptService() {}

@Pointcut("@annotation(com.example.annotation.LogRecord)")
public void ptLogRecord() {}

// 组合使用：|| 或、&& 与、! 非
@Pointcut("ptService() || ptLogRecord()")
public void ptAll() {}
```

> `@Pointcut` 修饰的方法**只作为载体**，方法体为空、返回值 `void`，不会被实际调用。

---

## 九、连接点信息获取

### 9.1 `JoinPoint` 常用 API

| 方法 | 说明 |
|---|---|
| `getSignature()` | 获取方法签名（方法名、声明类等） |
| `getArgs()` | 获取方法实参数组 |
| `getTarget()` | 获取**目标对象** |
| `getThis()` | 获取**代理对象** |
| `getSignature().getName()` | 方法名 |
| `getSignature().getDeclaringTypeName()` | 声明该方法的类全限定名 |

### 9.2 `ProceedingJoinPoint`

`ProceedingJoinPoint` 继承 `JoinPoint`，额外提供 `proceed()`，**仅 `@Around` 可用**：

```java
@Around("@annotation(com.example.annotation.LogRecord)")
public Object record(ProceedingJoinPoint pjp) throws Throwable {
    MethodSignature sig = (MethodSignature) pjp.getSignature();
    Method method = sig.getMethod();
    LogRecord anno = method.getAnnotation(LogRecord.class);   // 读取注解属性

    log.info("操作 = {}，参数 = {}", anno.value(), Arrays.toString(pjp.getArgs()));
    return pjp.proceed();
}
```

---

## 十、完整案例：自定义注解 + 耗时统计

**需求**：对标注 `@LogRecord` 的方法统计耗时，并输出方法名、参数、返回值与异常。

```java
// 1. 注解
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface LogRecord {
    String value() default "";
}

// 2. 切面
@Slf4j
@Aspect
@Component
@Order(1)
public class LogRecordAspect {

    @Around("@annotation(com.example.annotation.LogRecord)")
    public Object around(ProceedingJoinPoint pjp) throws Throwable {
        MethodSignature sig = (MethodSignature) pjp.getSignature();
        LogRecord anno = sig.getMethod().getAnnotation(LogRecord.class);
        String target = pjp.getTarget().getClass().getSimpleName();
        String method = sig.getName();

        long begin = System.currentTimeMillis();
        try {
            Object result = pjp.proceed();
            log.info("[{}] {}.{} 成功，耗时 {} ms，返回值 = {}",
                    anno.value(), target, method,
                    System.currentTimeMillis() - begin, result);
            return result;
        } catch (Throwable e) {
            log.error("[{}] {}.{} 异常，耗时 {} ms，异常 = {}",
                    anno.value(), target, method,
                    System.currentTimeMillis() - begin, e.getMessage(), e);
            throw e;    // 必须重抛，保留原始异常语义与事务回滚
        }
    }
}

// 3. 使用
@Service
public class ReportServiceImpl {
    @LogRecord("月度报表")
    public String buildReport(int month) throws InterruptedException {
        Thread.sleep(300);
        return "report-" + month;
    }
}
```

---



## 十一、易错点清单

| # | 易错点 | 正确做法 |
|---|---|---|
| 1 | 切面类只写 `@Aspect` 未写 `@Component` | 两个注解都要，否则切面不生效 |
| 2 | `@Around` 漏写 `return proceed()` | 必须 `Object` 接收并返回 |
| 3 | 捕获异常后未重抛 | `throw e`，否则事务与上层异常处理失效 |
| 4 | 自定义注解未加 `@Retention(RUNTIME)` | 注解在运行期不可见，`@annotation` 匹配不到 |
| 5 | 同类内部方法调用（`this.xxx()`） | 不经过代理，切面失效；需注入自身代理或拆分 Bean |
| 6 | 切入点范围写成 `execution(* *(..))` | 限定包与类，避免全量代理 |
| 7 | 依赖默认类名字母序 | 显式 `@Order` 控制顺序 |
| 8 | 目标类是 `final` / 方法是 `private` | CGLIB 无法代理，切面不生效 |

---

## 十二、小结

- **是什么**：面向特定方法编程，用代理在指定方法前后织入公共逻辑。
- **怎么用**：引 `spring-boot-starter-aop` → `@Aspect` + `@Component` → 定义切入点 → 写通知。
- **靠什么实现**：JDK 动态代理（接口）/ CGLIB 动态代理（继承），Spring Boot 默认 CGLIB。
- **进阶三件事**：环绕通知的正确写法、`@Order` 控制多切面顺序、`execution` 与 `@annotation` 的选用。

> **记忆口诀**：目标对象被代理，连接点里挑切入点，通知加上切入点组成切面，织入之后变代理。

---

## 十三、ThreadLocal（延伸）

> **为什么 AOP 笔记要讲 ThreadLocal**：切面最常见的用途是记录操作日志、校验数据权限、注入链路 ID，这些逻辑都需要"当前请求的上下文"（当前登录用户、部门 ID、traceId）。而切面是**无参**的——它拿不到 Controller 的方法入参，也不想为此改动每个业务方法签名。ThreadLocal 就是这条**隐式的上下文通道**：在一处写入，在同一条请求线程的任意位置读取。

### 13.1 是什么

**ThreadLocal**：线程局部变量。每个线程持有独立副本，互不干扰。本质是一张"以当前线程为 key 的隐式 Map"，用空间换时间——省去层层传参，代价是每个线程各存一份。

四种"传递数据"的方式对比：

| 方式 | 作用域 | 优点 | 缺点 |
|---|---|---|---|
| 方法参数 | 调用链上显式传递 | 依赖关系清晰、可测试 | 层数一多就"参数污染"，签名膨胀 |
| 实例变量（成员字段） | 单例 Bean 内共享 | 无需传参 | **线程不安全**，并发下互相覆盖 |
| **ThreadLocal** | 单条线程（≈ 一次请求） | 隐式传递、线程隔离、无需改签名 | 有内存泄漏与线程复用风险，需严格清理 |
| Request 对象 | 仅 Web 层 | 直观 | Service / 切面层拿不到，破坏分层 |

> 核心价值一句话：**ThreadLocal 解决"横向隐式传参"，AOP 解决"纵向逻辑织入"，两者天然互补。**

### 13.2 内部结构

关键事实：**数据不存在 ThreadLocal 对象里，而是存在 Thread 里。**

```text
Thread
  └── threadLocals : ThreadLocal.ThreadLocalMap
        └── Entry[] table
              ├── Entry(key=弱引用 → ThreadLocal 实例, value=强引用 → 实际值)
              └── Entry(...)
```

- `Thread` 类持有 `threadLocals` 字段，每个线程一份；
- `ThreadLocal` 只作为**查找的 key**，`get()` 时以 `this` 为 key 在当前线程的 Map 中取值；
- `Entry` 的 key 是**弱引用**（允许 ThreadLocal 对象被回收），value 是**强引用**；
- 冲突用开放地址法（线性探测）解决，哈希增量 `0x61c88647`（黄金分割数）。

**内存泄漏的根因**就在这个强弱引用组合上：

```text
ThreadLocal 对象被回收 → Entry 的 key 变成 null
但 value 仍被 Entry 强引用 → 无法回收
线程来自线程池、长期存活 → 这条 Entry 一直挂着 → 内存泄漏
```

`ThreadLocal` 在 `get/set/remove` 时会顺手清理 `key == null` 的陈旧 Entry，但**清理是被动的、不保证及时**。所以必须显式 `remove()`，不能指望自动回收。

### 13.3 与 AOP 的三类配合

| 场景 | 切面做什么 | ThreadLocal 里放什么 |
|---|---|---|
| **操作日志** | 记录"谁调用了哪个方法、结果如何" | 当前用户 ID / 用户名 |
| **数据权限** | 拼接 `WHERE dept_id IN (...)` | 当前用户的部门 / 租户 ID |
| **链路追踪** | 给日志批量打标签 | traceId（也可直接用 MDC） |

三者的共同点：**切面只需要读，不应该写，更不应该清理。**

### 13.4 生命周期：谁 set、谁 remove

这是本节最重要的一条，也是最容易写错的地方：

```mermaid
flowchart TD
    A["请求进入"] --> B["Filter：解析 token<br/>UserContext.set(userId)"]
    B --> C["Controller"]
    C --> D["AOP 切面<br/>UserContext.get() 只读"]
    D --> E["Service / Mapper"]
    E --> F["响应返回"]
    F --> G["Filter 的 finally<br/>UserContext.remove()"]
```

**职责划分**：

| 环节 | 职责 | 原因 |
|---|---|---|
| Filter / Interceptor | `set()` + `remove()` | 位于请求边界，生命周期与线程占用一致 |
| Controller / Service | 只读 `get()` | 业务层不感知存储细节 |
| **AOP 切面** | **只读 `get()`，禁止 `remove()`** | 切面在调用链**中间**，此时清理会让 Controller 后续逻辑读不到值；且切面可能不执行（切入点未命中），无法保证成对 |

> **常见错误**：在 `@Around` 的 `finally` 里 `remove()`。若同一请求中切面执行了两次（两个被增强的方法），第二次进入时上下文已被清空，读到 `null`；而 Controller 在切面之后仍需用户信息，也会失效。

### 13.5 完整实现

**（1）上下文持有类**

```java
public final class UserContext {

    private static final ThreadLocal<Long> CURRENT_USER = new ThreadLocal<>();

    private UserContext() {
    }

    public static void set(Long userId) {
        CURRENT_USER.set(userId);
    }

    /** 可能为 null：定时任务、异步线程、未登录接口 */
    public static Long get() {
        return CURRENT_USER.get();
    }

    /** 必须调用，否则线程复用时会把上一个用户的数据带给下一个请求 */
    public static void remove() {
        CURRENT_USER.remove();
    }
}
```

**（2）Filter 负责写入与清理**

```java
@Component
public class UserContextFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        try {
            Long userId = parseUserId(request);   // 解析 token / session
            if (userId != null) {
                UserContext.set(userId);
            }
            chain.doFilter(request, response);
        } finally {
            UserContext.remove();                 // 出口必清，写在这里而不是切面里
        }
    }

    private Long parseUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        return token == null ? null : JwtUtil.parseUserId(token);
    }
}
```

**（3）切面只读使用**

```java
@Slf4j
@Aspect
@Component
public class OpLogAspect {

    @Around("@annotation(com.example.annotation.OpLog)")
    public Object around(ProceedingJoinPoint pjp) throws Throwable {
        Long userId = UserContext.get();          // 只读
        if (userId == null) {
            log.warn("未获取到当前用户，跳过操作日志：{}", pjp.getSignature().getName());
            return pjp.proceed();
        }

        try {
            Object result = pjp.proceed();
            log.info("用户 {} 执行 {} 成功", userId, pjp.getSignature().getName());
            return result;
        } catch (Throwable e) {
            log.error("用户 {} 执行 {} 异常", userId, pjp.getSignature().getName(), e);
            throw e;
        }
    }
}
```

### 13.6 五个高频坑

| # | 坑 | 现象 | 处理 |
|---|---|---|---|
| 1 | **忘记 `remove()`** | 线程池复用后，B 请求读到 A 用户的 ID，越权操作、日志串号 | `finally` 中强制清理，且清理点放在请求边界 |
| 2 | **在切面里 `remove()`** | 切面之后 Controller 读到 `null`；同一请求多个切面时上下文被提前清空 | 切面只读，清理交给 Filter |
| 3 | **子线程 / 异步读不到** | `@Async`、`CompletableFuture`、线程池任务里全部为 `null` | 用 `TaskDecorator` 手动复制上下文，或换 TTL |
| 4 | **误用 `InheritableThreadLocal`** | 上线后"有时能取到、有时取不到" | 它只在**创建子线程时**复制一次，线程池线程是复用的，复制时机不可控 |
| 5 | **塞入大对象** | 内存占用成倍放大，GC 压力上升 | 只放 ID、字符串等轻量标识，不放实体或集合 |

**关于 `TransmittableThreadLocal`（TTL）**：阿里开源的增强版，专为线程池设计——通过 `TtlExecutors` 包装线程池或 java agent，在任务提交/执行时自动传递上下文。适合"异步任务必须继承请求上下文"的场景（如异步落库、消息发送）。

**关于 MDC**：`MDC.put("traceId", ...)` 底层同样是 ThreadLocal（Logback 实现），因此**上面所有关于线程池的坑对 MDC 一样成立**。异步场景需手动 `MDC.getCopyOfContextMap()` 传递。

**关于虚拟线程（JDK 21+）**：每个虚拟线程各持一份 ThreadLocal，百万级虚拟线程会造成显著内存开销。这类场景官方建议改用 `ScopedValue`（预览特性）或显式传参；JDK 17 项目暂不受影响。

### 13.7 小结

| 维度 | 结论 |
|---|---|
| 定位 | 线程级隐式上下文容器，不是缓存，不是全局变量 |
| 写入 / 清理 | Filter 或 Interceptor 负责，`finally` 中 `remove()` |
| 切面职责 | **只读**，不写不清，读到 `null` 要能降级 |
| 线程池 | 默认不传递；需 TTL 或 `TaskDecorator` |
| 内存 | key 弱引用 + value 强引用 ⇒ 不 `remove` 就是泄漏 |

> **一句话记忆**：ThreadLocal 是"这条线程的便签"，AOP 是"贴在方法前后的动作"；便签要在门口贴、在出门前撕，切面只负责看。

---
