## 目录

- [[#一、XML 方式 AOP 快速入门]]
    - [[#核心思路]]
    - [[#XML 方式配置 AOP 的步骤]]
    - [[#示例]]
- [[#二、XML 方式 AOP 配置详解：切点表达式]]
- [[#三、AspectJ 的 five 种通知类型]]
- [[#四、AOP 的两种配置方式（XML vs 注解）]]

---

## 一、XML 方式 AOP 快速入门

### 核心思路

通过**配置文件**的方式，解决"为方法动态增强"的问题，开发者只需要声明：

- 哪些**包、类、方法**需要被增强（→ 切点表达式）
- 目标方法要被**哪些通知方法**增强
- 增强是执行在目标方法**之前**还是**之后**（→ 通知类型）

> 代理对象的生成、配置文件的解析、织入过程，Spring 已经帮我们**封装好了**，我们只负责配置。

### XML 方式配置 AOP 的步骤

1. 导入 AOP 依赖（`spring-context`、`aspectjweaver` 等）
2. 编写**目标类**（核心业务）和**通知类**（增强逻辑）
3. 在 XML 中配置**目标对象**和**通知对象**的 Bean
4. 使用 `<aop:config>` 配置切面：
   - `<aop:aspect>` 声明切面，`ref` 指向通知 Bean
   - `<aop:pointcut>` 声明切入点，`expression` 指定切点表达式
   - `<aop:before>` / `<aop:after-returning>` 等声明通知，`method` 指定通知方法，`pointcut-ref` 引用切入点

### 示例

**目标接口与实现类**

```java
public interface UserService {
    void save();
    void delete();
}

public class UserServiceImpl implements UserService {
    public void save()   { System.out.println("保存用户"); }
    public void delete() { System.out.println("删除用户"); }
}
```

**通知类**

```java
public class LogAdvice {
    public void before()        { System.out.println("前置增强：记录日志"); }
    public void afterReturning(){ System.out.println("后置增强：记录日志"); }
}
```

**applicationContext.xml**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:aop="http://www.springframework.org/schema/aop"
       xsi:schemaLocation="
           http://www.springframework.org/schema/beans
           http://www.springframework.org/schema/beans/spring-beans.xsd
           http://www.springframework.org/schema/aop
           http://www.springframework.org/schema/aop/spring-aop.xsd">

    <!-- 目标对象 -->
    <bean id="userService" class="com.example.service.impl.UserServiceImpl"/>

    <!-- 通知对象 -->
    <bean id="logAdvice" class="com.example.advice.LogAdvice"/>

    <!-- AOP 配置 -->
    <aop:config>
        <!-- 切面：通知 + 切点 -->
        <aop:aspect ref="logAdvice">
            <!-- 切点：哪些方法需要被增强 -->
            <aop:pointcut id="pc"
                expression="execution(* com.example.service.*.*(..))"/>
            <!-- 通知：何时增强 + 增强方法 -->
            <aop:before method="before" pointcut-ref="pc"/>
            <aop:after-returning method="afterReturning" pointcut-ref="pc"/>
        </aop:aspect>
    </aop:config>

</beans>
```

**测试**

```java
public class AopTest {
    public static void main(String[] args) {
        ApplicationContext ctx =
            new ClassPathXmlApplicationContext("applicationContext.xml");
        UserService userService = ctx.getBean("userService", UserService.class);
        userService.save();   // 调用的是代理对象
    }
}
```

**运行结果**

```text
前置增强：记录日志
保存用户
后置增强：记录日志
```

## 二、XML 方式 AOP 配置详解：切点表达式

AspectJ 切点表达式通用语法：

```text
execution([修饰符] 返回值类型 包名.类名.方法名(参数) [异常类型])
```

**常用通配符**

| 符号 | 含义 |
|---|---|
| `*` | 匹配任意字符（可用于修饰符、返回值、包名、类名、方法名） |
| `..` | 匹配任意层级的包，或任意个数、类型的参数 |
| `+` | 匹配指定类及其子类 |

**常见表达式示例**

| 表达式 | 含义 |
|---|---|
| `execution(public void com.example.service.UserServiceImpl.save())` | 精确匹配某个方法 |
| `execution(* com.example.service.UserServiceImpl.*(..))` | 匹配该类的所有方法，任意返回值、任意参数 |
| `execution(* com.example.service.*.*(..))` | 匹配 service 包下所有类的所有方法（不含子包） |
| `execution(* com.example.service..*.*(..))` | 匹配 service 包**及其子包**下所有类的所有方法 |
| `execution(* save*(..))` | 匹配所有以 `save` 开头的方法 |

> 注意：`execution` 中**返回值类型不能省略**，用 `*` 表示任意返回值。

## 三、AspectJ 的 five 种通知类型

| 通知类型 | XML 标签 | 注解 | 执行时机 |
|---|---|---|---|
| 前置通知 | `<aop:before>` | `@Before` | 目标方法执行**前** |
| 后置通知 | `<aop:after-returning>` | `@AfterReturning` | 目标方法**正常返回**后 |
| 异常通知 | `<aop:after-throwing>` | `@AfterThrowing` | 目标方法**抛出异常**后 |
| 最终通知 | `<aop:after>` | `@After` | 目标方法执行后（**无论是否异常**，类似 finally） |
| 环绕通知 | `<aop:around>` | `@Around` | 目标方法**前后**增强，可控制目标方法是否执行 |

**环绕通知特殊点**

- 通知方法参数需为 `ProceedingJoinPoint`（`JoinPoint` 的子接口）；
- 需手动调用 `proceed()` 才会执行目标方法，可修改返回值；
- 常用于事务控制、性能监控等需要"包住"目标方法的场景。

```java
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    System.out.println("环绕前");
    Object result = pjp.proceed();   // 执行目标方法
    System.out.println("环绕后");
    return result;
}
```

## 四、AOP 的两种配置方式（XML vs 注解）

**相同点**

- 底层都基于**动态代理**（JDK / CGLIB）；
- 通知的**五种类型**一致；
- **切点表达式**语法一致（均为 AspectJ）。

**不同点**

| 维度 | XML 配置 | 注解配置 |
|---|---|---|
| 切面声明 | `<aop:aspect>` | `@Aspect` |
| 通知声明 | `<aop:before>` 等标签 | `@Before` / `@After` 等 |
| 切点声明 | `<aop:pointcut>` | `@Pointcut` |
| 开启 AOP | aop 命名空间自动生效 | 需 `<aop:aspectj-autoproxy/>` 或 `@EnableAspectJAutoProxy` |
| 代码侵入性 | 不侵入代码 | 注解侵入目标/通知类 |
| 配置位置 | 集中在一个配置文件，便于统一管理 | 分散在各类中，直观简洁 |
| 适用场景 | 老项目、需要集中管理 | 新项目、追求简洁 |

> **选择建议**：新项目优先用**注解方式**，简洁高效；老项目或需集中管控的场景使用 **XML 方式**。

---

