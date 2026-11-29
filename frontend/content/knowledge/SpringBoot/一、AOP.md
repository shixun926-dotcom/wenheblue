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
