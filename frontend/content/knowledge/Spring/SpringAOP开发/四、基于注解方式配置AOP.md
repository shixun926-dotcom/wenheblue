## 目录

- [[#一、注解方式 AOP 基本使用]]
    - [[#核心思路]]
    - [[#使用步骤]]
    - [[#示例]]
- [[#二、注解方式 AOP 配置详解]]
    - [[#1. 核心注解一览]]
    - [[#2. @Pointcut 声明与引用]]
    - [[#3. 五种通知的注解写法]]
    - [[#4. 切面优先级 @Order]]
    - [[#5. @EnableAspectJAutoProxy 常用属性]]
    - [[#6. 注解方式 vs XML 方式]]
- [[#三、注解方式 AOP 原理剖析]]
    - [[#1. @EnableAspectJAutoProxy 的内部机制]]
    - [[#2. 核心类结构]]
    - [[#3. 自动代理的时机]]
    - [[#4. 切点匹配流程]]
    - [[#5. 代理方式的选择]]
    - [[#6. 方法调用流程（责任链）]]
    - [[#7. 原理一句话总结]]
- [[#四、常见坑点提醒]]

---

## 一、注解方式 AOP 基本使用

### 核心思路

用**注解**代替 XML 来声明切面、切点和通知，再通过**开启自动代理**让 Spring 自动完成解析与织入。

- 切面类：`@Aspect` + `@Component`
- 通知方法：`@Before` / `@AfterReturning` / `@AfterThrowing` / `@After` / `@Around`
- 切点：`@Pointcut`，或直接在通知注解中写表达式
- 开启代理：XML 用 `<aop:aspectj-autoproxy/>`，Java 配置用 `@EnableAspectJAutoProxy`

### 使用步骤

1. 导入依赖（`spring-context`、`aspectjweaver`）
2. 编写**目标类**与**通知类**
3. 通知类标注 `@Aspect`、`@Component`
4. 通知方法标注对应注解，并指定切点表达式
5. **开启自动代理**（`@EnableAspectJAutoProxy` 或 `<aop:aspectj-autoproxy/>`）
6. 测试验证

### 示例

**目标接口与实现**

```java
public interface UserService {
    void save();
    void delete();
}

@Component
public class UserServiceImpl implements UserService {
    public void save()   { System.out.println("保存用户"); }
    public void delete() { System.out.println("删除用户"); }
}
```

**通知类（切面）**

```java
@Component
@Aspect
public class LogAdvice {

    @Before("execution(* com.example.service.*.*(..))")
    public void before() {
        System.out.println("前置增强：记录日志");
    }

    @AfterReturning("execution(* com.example.service.*.*(..))")
    public void afterReturning() {
        System.out.println("后置增强：记录日志");
    }
}
```

**Java 配置类**

```java
@Configuration
@ComponentScan("com.example")
@EnableAspectJAutoProxy   // 开启 AOP 自动代理（关键）
public class SpringConfig {
}
```

**等价 XML 写法**

```xml
<!-- 开启注解扫描 -->
<context:component-scan base-package="com.example"/>
<!-- 开启 AOP 自动代理 -->
<aop:aspectj-autoproxy/>
```

**测试**

```java
public class AopTest {
    public static void main(String[] args) {
        ApplicationContext ctx =
            new AnnotationConfigApplicationContext(SpringConfig.class);
        UserService userService = ctx.getBean(UserService.class);
        userService.save();   // 调用代理对象
    }
}
```

**运行结果**

```text
前置增强：记录日志
保存用户
后置增强：记录日志
```

## 二、注解方式 AOP 配置详解

### 1. 核心注解一览

| 注解 | 标注位置 | 作用 |
|---|---|---|
| `@Aspect` | 类 | 声明该类为**切面** |
| `@Pointcut` | 方法 | 声明**可复用**的切点（方法体为空，仅作载体） |
| `@Before` | 方法 | **前置**通知 |
| `@AfterReturning` | 方法 | **后置**通知（正常返回后） |
| `@AfterThrowing` | 方法 | **异常**通知 |
| `@After` | 方法 | **最终**通知（无论是否异常） |
| `@Around` | 方法 | **环绕**通知 |
| `@Order` | 类 | 切面**优先级**，值越小优先级越高 |
| `@EnableAspectJAutoProxy` | 配置类 | 开启自动代理 |

### 2. @Pointcut 声明与引用

```java
@Component
@Aspect
public class LogAdvice {

    // 声明切点
    @Pointcut("execution(* com.example.service.*.*(..))")
    public void pc() {}

    // 同一切面内引用
    @Before("pc()")
    public void before() { ... }

    // 引用其他切面的切点（全限定：类名.方法名）
    @Before("com.example.advice.TxAdvice.txPointcut()")
    public void before2() { ... }
}
```

> 切点方法只需**声明、无需实现**（空方法体），其方法名即切点的引用名。

### 3. 五种通知的注解写法

**前置通知 @Before**

```java
@Before("pc()")
public void before(JoinPoint jp) {
    System.out.println("方法：" + jp.getSignature().getName());
}
```

**后置通知 @AfterReturning（绑定返回值）**

```java
@AfterReturning(value = "pc()", returning = "result")
public void afterReturning(JoinPoint jp, Object result) {
    System.out.println("返回值：" + result);
}
```

**异常通知 @AfterThrowing（绑定异常）**

```java
@AfterThrowing(value = "pc()", throwing = "ex")
public void afterThrowing(JoinPoint jp, Throwable ex) {
    System.out.println("异常：" + ex.getMessage());
}
```

**最终通知 @After**

```java
@After("pc()")
public void after(JoinPoint jp) {
    System.out.println("最终通知，类似 finally");
}
```

**环绕通知 @Around（可控制目标方法）**

```java
@Around("pc()")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    System.out.println("环绕前");
    Object result = pjp.proceed();   // 执行目标方法（必须）
    System.out.println("环绕后");
    return result;                   // 返回值必须 return
}
```

### 4. 切面优先级 @Order

多个切面同时增强同一方法时，用 `@Order` 控制顺序；**前置通知按值升序执行，最终/后置通知按值降序执行**（类似栈的进出）。

```java
@Aspect
@Component
@Order(1)          // 值越小，优先级越高
public class LogAdvice { ... }

@Aspect
@Component
@Order(2)
public class TxAdvice { ... }
```

### 5. @EnableAspectJAutoProxy 常用属性

| 属性 | 默认 | 说明 |
|---|---|---|
| `proxyTargetClass` | false | true 时强制使用 **CGLIB** 代理（即使有接口） |
| `exposeProxy` | false | 是否暴露代理对象，供 `AopContext.currentProxy()` 获取 |

```java
@EnableAspectJAutoProxy(proxyTargetClass = true, exposeProxy = true)
```

> `exposeProxy` 常用于**同类方法内部调用事务/通知失效**的场景（通过 `AopContext.currentProxy()` 拿到代理再调用）。

### 6. 注解方式 vs XML 方式

| 维度 | 注解方式 | XML 方式 |
|---|---|---|
| 切面声明 | `@Aspect` | `<aop:aspect>` |
| 通知声明 | `@Before` 等 | `<aop:before>` 等 |
| 切点声明 | `@Pointcut` | `<aop:pointcut>` |
| 开启代理 | `@EnableAspectJAutoProxy` / `<aop:aspectj-autoproxy/>` | aop 命名空间自动生效 |
| 代码侵入性 | 有（注解写在类上） | 无 |
| 管理方式 | 分散在各类，直观 | 集中配置，统一 |

## 三、注解方式 AOP 原理剖析

### 1. @EnableAspectJAutoProxy 的内部机制

`@EnableAspectJAutoProxy` 通过 `@Import` 导入注册器，注册核心组件：

```java
@Import(AspectJAutoProxyRegistrar.class)
public @interface EnableAspectJAutoProxy { ... }
```

```text
@EnableAspectJAutoProxy
   └─ @Import(AspectJAutoProxyRegistrar)
         └─ 向容器注册 AnnotationAwareAspectJAutoProxyCreator
```

- `AspectJAutoProxyRegistrar`：注册器，负责向容器注册自动代理创建器；
- `AnnotationAwareAspectJAutoProxyCreator`：**核心组件**，本质是一个 **BeanPostProcessor**。

### 2. 核心类结构

| 类 / 接口 | 作用 |
|---|---|
| `@EnableAspectJAutoProxy` | 开关，开启 AspectJ 自动代理 |
| `AspectJAutoProxyRegistrar` | 注册 `AnnotationAwareAspectJAutoProxyCreator` |
| `AnnotationAwareAspectJAutoProxyCreator` | 解析 `@Aspect` 切面、匹配切点、决定是否代理 |
| `AbstractAutoProxyCreator` | 实现 `BeanPostProcessor`，在 Bean **初始化后**创建代理 |
| `Pointcut` | 切点，匹配方法 |
| `Advisor` | 通知器（= 切点 + 通知），是拦截的最小单位 |
| `AopProxyFactory` | 创建 `AopProxy`（JDK 或 CGLIB） |

继承关系（简化）：

```text
AnnotationAwareAspectJAutoProxyCreator
   extends AspectJAwareAdvisorAutoProxyCreator
   extends AbstractAdvisorAutoProxyCreator
   extends AbstractAutoProxyCreator
   实现 SmartInstantiationAwareBeanPostProcessor、BeanFactoryAware
```

### 3. 自动代理的时机

`AbstractAutoProxyCreator` 的 `postProcessAfterInitialization()` 是关键：

```text
Bean 实例化完成
   │
   ▼
postProcessAfterInitialization(bean, beanName)
   │  ① 找出所有能匹配该 Bean 的 Advisor（切点 + 通知）
   │  ② 若匹配到 → 创建代理对象
   │  ③ 若不匹配 → 返回原 Bean
   ▼
容器中持有的是【代理对象】
```

> 也就是说：**代理是在 Bean 初始化后、被"后置处理"时生成的**。

### 4. 切点匹配流程

```text
① 获取所有 @Aspect 切面对象
      （扫描 BeanFactory 中所有 bean，判断是否标注 @Aspect）
② 解析每个切面：提取 @Pointcut、通知方法，封装为 Advisor
③ 用 Pointcut 逐个匹配目标 Bean 的每个方法
④ 若至少有一个方法匹配 → 生成代理对象
⑤ 匹配信息 + 通知组成【拦截器链】缓存在代理中
```

### 5. 代理方式的选择

| 条件 | 使用的代理 |
|---|---|
| 目标类**实现接口**（默认） | JDK 动态代理（`JdkDynamicAopProxy`） |
| 目标类**未实现接口** | CGLIB 动态代理（`CglibAopProxy`） |
| `proxyTargetClass = true` | 强制 CGLIB |

### 6. 方法调用流程（责任链）

调用代理对象方法时：

```text
代理对象.方法()
   │
   ▼
JdkDynamicAopProxy.invoke()  /  CglibAopProxy.intercept()
   │
   ▼
获取【拦截器链】（Advisor 列表，按 @Order 排序）
   │
   ▼
ReflectiveMethodInvocation.proceed()
   │  责任链方式依次执行
   ├─ 前置通知
   ├─ 目标方法
   ├─ 后置 / 异常通知
   └─ 最终通知
   ▼
返回结果
```

> 所有通知最终都被统一成 **`MethodInterceptor`**，通过 `proceed()` 逐个向后传递，这与手写 JDK 动态代理中"增强前后包裹目标方法"的思想完全一致，只是 Spring 帮我们做了更复杂的编排。

### 7. 原理一句话总结

> `@EnableAspectJAutoProxy` 注册了一个 **BeanPostProcessor（`AnnotationAwareAspectJAutoProxyCreator`）**，它在 Bean 初始化后解析 `@Aspect` 切面、用切点匹配方法，若匹配则为该 Bean 生成**代理对象**，调用时通过**拦截器链**依次执行通知和目标方法。

## 四、常见坑点提醒

- 忘记加 `@EnableAspectJAutoProxy` 或 `<aop:aspectj-autoproxy/>`，切面**不会生效**；
- `@Aspect` 类必须被 Spring 管理（`@Component` 或配置为 Bean）；
- 环绕通知**必须 `proceed()` 且 `return`**，否则目标方法不执行或返回值为 null；
- `returning` / `throwing` 的值必须与通知方法**参数名一致**；
- 切面的 `@Order` 只影响切面间顺序，同一通知类型同类排序执行；
- JDK 代理下，**只能增强接口中声明的方法**，实现类中新增的非接口方法不会被增强（需改用 CGLIB）。

---

需要的话，我可以继续整理 **Spring 事务管理（`@Transactional` 原理、传播行为、失效场景与 AOP 的关系）**，方便你接着写下一篇笔记。
