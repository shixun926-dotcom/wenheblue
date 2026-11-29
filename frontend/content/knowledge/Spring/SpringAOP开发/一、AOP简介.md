## 目录

- [[#一、AOP 概念]]
- [[#二、OOP 与 AOP 的关系]]
- [[#三、AOP 思想的实现方案]]
- [[#四、模拟 AOP 的基础代码（JDK 动态代理）]]
- [[#五、AOP 相关概念]]
- [[#六、通知（增强）类型]]
- [[#七、执行流程示意]]

---

## 一、AOP 概念

- **AOP**（Aspect Oriented Programming）：面向切面编程，是一种编程范式（思想），是对 OOP 的补充。
- **核心思想**：把散布在业务代码中的**横切关注点**（日志、事务、权限、性能监控、异常处理等）抽取出来，通过**代理技术**在不修改原代码的前提下，为方法动态地"增强"功能。
- **目的**：降低耦合、减少重复代码、提高可维护性与可复用性。

> 一句话理解：**在不改动目标代码的情况下，动态地给方法"加戏"。**

## 二、OOP 与 AOP 的关系

- **OOP**（Object Oriented Programming）面向对象编程：以"类 / 对象"为基本单位，通过封装、继承、多态来组织业务逻辑。
- **OOP 的局限**：有些公共逻辑（横切关注点）会**分散在多个类中**，无法被很好地模块化，导致代码重复、耦合高。
- **两者关系**：AOP **不是替代** OOP，而是对 OOP 的**补充**——OOP 负责纵向的业务模块划分，AOP 负责横向的公共逻辑抽取。

| 维度 | OOP | AOP |
|---|---|---|
| 全称 | 面向对象编程 | 面向切面编程 |
| 核心单位 | 类、对象 | 切面（Aspect） |
| 关注方向 | 纵向：按业务划分模块 | 横向：抽取横切关注点 |
| 解决问题 | 核心业务逻辑的组织与复用 | 公共逻辑的解耦与增强 |
| 关系 | 基础编程思想 | 对 OOP 的补充，不是替代 |

## 三、AOP 思想的实现方案

AOP 的落地依赖**代理技术（Proxy）**：

- 为目标对象创建**代理对象**，调用方实际访问的是代理对象；
- 代理对象在调用**目标方法**的前、后或异常时，插入**增强方法**；
- 最终效果 = 目标方法（原有功能） + 增强方法（额外功能）。

**四个要素**：目标对象、目标方法、增强对象、增强方法。

| 实现方式 | 时期 | 原理 | 说明 |
|---|---|---|---|
| 静态代理 | 编译期 / 手写 | 手动编写代理类 | 代理类与目标类一一对应，代码冗余 |
| JDK 动态代理 | 运行期 | 基于**接口**，生成实现目标接口的代理类 | 目标对象**必须实现接口** |
| CGLIB 动态代理 | 运行期 | 基于**继承**，生成目标类的子类 | 目标类**不能被 final 修饰**，方法不能 final |

> Spring AOP 底层就是：**目标对象有接口用 JDK 动态代理，无接口用 CGLIB**。

## 四、模拟 AOP 的基础代码（JDK 动态代理）

```java
// 1. 目标接口
public interface UserService {
    void save();
    void delete();
}

// 2. 目标对象（核心业务）
public class UserServiceImpl implements UserService {
    public void save() {
        System.out.println("保存用户");
    }
    public void delete() {
        System.out.println("删除用户");
    }
}

// 3. 增强对象（增强逻辑）
public class LogAdvice {
    public void before() {
        System.out.println("【增强】方法执行前：记录日志");
    }
    public void after() {
        System.out.println("【增强】方法执行后：记录日志");
    }
}

// 4. 通过动态代理模拟 AOP
public class ProxyTest {
    public static void main(String[] args) {
        UserService target = new UserServiceImpl();   // 目标对象
        LogAdvice advice = new LogAdvice();           // 增强对象

        UserService proxy = (UserService) Proxy.newProxyInstance(
            target.getClass().getClassLoader(),
            target.getClass().getInterfaces(),
            (p, method, params) -> {
                advice.before();                      // 增强方法（前）
                Object result = method.invoke(target, params); // 目标方法
                advice.after();                       // 增强方法（后）
                return result;
            }
        );

        proxy.save();  // 调用的是代理对象
    }
}
```

**运行结果**：

```text
【增强】方法执行前：记录日志
保存用户
【增强】方法执行后：记录日志
```

## 五、AOP 相关概念

| 概念 | 英文 | 说明（关键点） | 举例 |
|---|---|---|---|
| 目标对象 | Target | 被代理的原始对象，包含**核心业务逻辑** | UserServiceImpl |
| 代理对象 | Proxy | 对目标对象增强后生成的**代理对象** | JDK / CGLIB 生成的代理实例 |
| 连接点 | JoinPoint | 程序执行中**可以被增强**的点；Spring AOP 中就是方法 | 类中的每一个方法 |
| 切入点 | Pointcut | **真正被增强**的连接点，通过匹配表达式确定 | 匹配 `save()` 方法 |
| 通知 / 增强 | Advice | 增强的**逻辑内容**及**执行时机**（做什么、什么时候做） | 日志、事务、前置/后置增强 |
| 切面 | Aspect | **切入点 + 通知**，规定"在哪里、做什么" | 日志切面 |
| 织入 | Weaving | 把切面应用到目标对象、**生成代理对象**的过程 | Spring 的运行期织入 |

**核心关系速记**：

- 切面 = 切入点 + 通知
- 连接点 ⊇ 切入点（切入点是"被选中的"连接点）
- 织入 = 生成代理对象、把增强逻辑作用到切入点上的过程

## 六、通知（增强）类型

| 通知类型 | 注解 | 执行时机 |
|---|---|---|
| 前置通知 | `@Before` | 目标方法执行**前** |
| 后置通知 | `@AfterReturning` | 目标方法**正常返回**后 |
| 异常通知 | `@AfterThrowing` | 目标方法**抛出异常**后 |
| 最终通知 | `@After` | 目标方法执行后（**无论是否异常**，类似 finally） |
| 环绕通知 | `@Around` | 目标方法**前后**都增强，可控制目标方法是否执行 |

## 七、执行流程示意

```text
调用方
  │
  ▼
代理对象（Proxy）
  │   ├─ ① 前置增强
  │   ▼
  │  目标对象 → 目标方法（核心业务）
  │   ├─ ② 后置 / 异常增强
  │   ▼
  └─ 返回结果
```

> **记忆口诀**：目标对象被代理，连接点里挑切入点，通知加上切入点组成切面，织入之后变代理。

---
