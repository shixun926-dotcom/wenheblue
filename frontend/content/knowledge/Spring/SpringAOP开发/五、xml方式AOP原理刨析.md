## 目录

- [[#一、AOP 的底层实现：动态代理]]
- [[#二、JDK 动态代理技术]]
    - [[#1. 原理]]
    - [[#2. 关键 API]]
    - [[#3. 完整示例]]
    - [[#4. 特点]]
- [[#三、CGLIB 动态代理技术]]
- [[#四、JDK vs CGLIB 对比]]
- [[#五、Spring AOP 中的实际应用]]
- [[#六、两种代理在 Spring 中的类结构]]
- [[#七、与 AOP 核心概念的对应关系]]
- [[#八、核心要点总结]]

---

## 一、AOP 的底层实现：动态代理

无论是 XML 方式还是注解方式，Spring AOP 底层都依赖**动态代理技术**：

- **JDK 动态代理**：基于**接口**，运行期生成实现了目标接口的代理类；
- **CGLIB 动态代理**：基于**继承**，运行期生成目标类的子类作为代理。

> Spring 会根据目标对象是否实现接口，**自动选择**其中一种。

## 二、JDK 动态代理技术

### 1. 原理

- 基于**接口**，在运行期动态生成一个实现了目标接口的代理类；
- 核心 API：`java.lang.reflect.Proxy` 和 `java.lang.reflect.InvocationHandler`；
- 代理类中所有方法调用都会转发给 `InvocationHandler.invoke()`，在这里插入增强逻辑并反射调用目标方法。

### 2. 关键 API

| API | 作用 |
|---|---|
| `Proxy.newProxyInstance(loader, interfaces, handler)` | 创建代理对象 |
| `InvocationHandler.invoke(proxy, method, args)` | 拦截方法调用 |
| `method.invoke(target, args)` | 反射调用目标方法 |

### 3. 完整示例

```java
// ① 目标接口
public interface UserService {
    void save();
    String find(int id);
}

// ② 目标对象
public class UserServiceImpl implements UserService {
    public void save()        { System.out.println("保存用户"); }
    public String find(int id){ return "用户" + id; }
}

// ③ 增强类
public class LogAdvice {
    public void before() { System.out.println("前置增强：记录日志"); }
    public void after()  { System.out.println("后置增强：记录日志"); }
}

// ④ InvocationHandler
public class JdkProxyHandler implements InvocationHandler {
    private final Object target;      // 目标对象
    private final LogAdvice advice;   // 增强对象

    public JdkProxyHandler(Object target, LogAdvice advice) {
        this.target = target;
        this.advice = advice;
    }

    @Override
    public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
        advice.before();                            // 增强（前）
        Object result = method.invoke(target, args);// 反射调用目标方法
        advice.after();                             // 增强（后）
        return result;
    }
}

// ⑤ 生成代理并调用
public class Main {
    public static void main(String[] args) {
        UserService target = new UserServiceImpl();
        LogAdvice advice = new LogAdvice();

        UserService proxy = (UserService) Proxy.newProxyInstance(
                target.getClass().getClassLoader(),
                target.getClass().getInterfaces(),
                new JdkProxyHandler(target, advice));

        proxy.save();
    }
}
```

**运行结果**

```text
前置增强：记录日志
保存用户
后置增强：记录日志
```

### 4. 特点

- **优点**：JDK 自带，无需第三方依赖；
- **缺点**：目标类**必须实现接口**，只能增强**接口中声明的方法**；
- 生成的代理类与目标类实现**同一接口**，属于"兄弟关系"。

## 三、CGLIB 动态代理技术

### 1. 原理

- 基于**继承**，运行期生成目标类的**子类**作为代理；
- 核心 API：`net.sf.cglib.proxy.Enhancer` 和 `MethodInterceptor`；
- 代理子类**重写**父类方法，方法调用时被拦截，插入增强逻辑后调用父类（目标）方法。

### 2. 关键 API

| API | 作用 |
|---|---|
| `Enhancer` | 创建代理对象的核心类 |
| `enhancer.setSuperclass(目标类)` | 设置父类（被代理类） |
| `enhancer.setCallback(MethodInterceptor)` | 设置方法拦截器 |
| `MethodInterceptor.intercept(...)` | 拦截方法调用 |
| `MethodProxy.invokeSuper(obj, args)` | 调用父类（目标）方法 |

### 3. 完整示例

```java
// ① 目标类（无需接口）
public class UserServiceImpl {
    public void save()        { System.out.println("保存用户"); }
    public String find(int id){ return "用户" + id; }
}

// ② MethodInterceptor
public class CglibProxyInterceptor implements MethodInterceptor {
    private final LogAdvice advice;

    public CglibProxyInterceptor(LogAdvice advice) {
        this.advice = advice;
    }

    /**
     * @param obj    代理对象
     * @param method 被拦截的方法
     * @param args   方法参数
     * @param proxy  方法代理
     */
    @Override
    public Object intercept(Object obj, Method method, Object[] args, MethodProxy proxy)
            throws Throwable {
        advice.before();                                // 增强（前）
        Object result = proxy.invokeSuper(obj, args);   // 调用父类（目标）方法
        advice.after();                                 // 增强（后）
        return result;
    }
}

// ③ 生成代理并调用
public class Main {
    public static void main(String[] args) {
        Enhancer enhancer = new Enhancer();
        enhancer.setSuperclass(UserServiceImpl.class);   // 设置父类
        enhancer.setCallback(new CglibProxyInterceptor(new LogAdvice()));

        UserServiceImpl proxy = (UserServiceImpl) enhancer.create();
        proxy.save();
    }
}
```

### 4. 特点

- **优点**：**无需接口**，可代理普通类；
- **缺点**：需第三方依赖（cglib）；**不能代理 `final` 类、`final` / `private` 方法**（无法被子类重写）；
- 生成的代理类是目标类的**子类**，属于"父子关系"。

## 四、JDK vs CGLIB 对比

| 维度 | JDK 动态代理 | CGLIB 动态代理 |
|---|---|---|
| 代理基础 | **接口** | **继承（子类）** |
| 前提条件 | 目标类**必须实现接口** | 目标类**不能是 final** |
| 生成结果 | 实现目标接口的类 | 目标类的子类 |
| 依赖 | JDK 自带 | 第三方 cglib |
| 方法限制 | 只能增强**接口方法** | 不能增强 **final / private** 方法 |
| 代理生成速度 | 快 | 相对慢 |
| 方法调用速度 | 反射调用，较慢（现代 JVM 已优化） | 直接调用，较快 |
| 关系 | 兄弟关系（同接口） | 父子关系（继承） |
| Spring 使用 | 有接口时默认使用 | 无接口时使用 |

## 五、Spring AOP 中的实际应用

Spring 通过 `DefaultAopProxyFactory` 决定使用哪种代理：

```java
// DefaultAopProxyFactory.createAopProxy() 简化逻辑
if (config.isOptimize() || config.isProxyTargetClass()
        || hasNoUserSuppliedProxyInterfaces(config)) {

    Class<?> targetClass = config.getTargetClass();

    // 目标类是接口 或 本身已是 JDK 代理 → 用 JDK 动态代理
    if (targetClass.isInterface() || Proxy.isProxyClass(targetClass)) {
        return new JdkDynamicAopProxy(config);
    }
    // 否则用 CGLIB
    return new CglibAopProxy(config);
} else {
    return new JdkDynamicAopProxy(config);
}
```

**决策规则**

| 条件 | 使用的代理 | Spring 实现类 |
|---|---|---|
| 目标类**实现接口**（默认） | JDK 动态代理 | `JdkDynamicAopProxy` |
| 目标类**未实现接口** | CGLIB 动态代理 | `CglibAopProxy` |
| `proxyTargetClass = true` | **强制** CGLIB | `CglibAopProxy` |

> 补充：Spring 3.2 之后，CGLIB 已被**重新打包集成到 spring-core** 中，无需额外引入依赖。

## 六、两种代理在 Spring 中的类结构

| 类 / 接口 | 说明 |
|---|---|
| `AopProxy` | 代理的顶层接口，定义 `getProxy()` |
| `JdkDynamicAopProxy` | 实现 `AopProxy`、`InvocationHandler`，JDK 代理 |
| `CglibAopProxy` | 实现 `AopProxy`，内部使用 `Enhancer`，CGLIB 代理 |
| `DefaultAopProxyFactory` | 根据条件选择代理方式 |
| `MethodInterceptor` | 通知最终统一成的拦截器接口 |

> 无论 JDK 还是 CGLIB，最终增强逻辑都会统一成 **`MethodInterceptor`**，以**责任链**方式依次执行。

## 七、与 AOP 核心概念的对应关系

| AOP 概念 | 在代理中的体现 |
|---|---|
| 目标对象 | 被代理的原始对象（JDK 的 target / CGLIB 的父类实例） |
| 代理对象 | JDK 生成 / CGLIB 生成的代理实例 |
| 通知（增强） | `invoke()` / `intercept()` 中插入的逻辑 |
| 织入 | 生成代理对象并绑定增强逻辑的过程 |
| 切入点 | 决定哪些方法进入 `invoke()` / `intercept()` 被增强 |

## 八、核心要点总结

- Spring AOP 的底层就是 **JDK 动态代理 + CGLIB 动态代理**；
- **JDK**：基于接口，`Proxy` + `InvocationHandler`，要求目标类实现接口；
- **CGLIB**：基于继承，`Enhancer` + `MethodInterceptor`，不能代理 final 类 / 方法；
- Spring 默认"**有接口用 JDK，无接口用 CGLIB**"，可通过 `proxyTargetClass` 强制 CGLIB；
- 手写动态代理就是最朴素的 AOP 实现，Spring 在其上做了通用化（切点表达式、多种通知、拦截器链、排序等）。

---
