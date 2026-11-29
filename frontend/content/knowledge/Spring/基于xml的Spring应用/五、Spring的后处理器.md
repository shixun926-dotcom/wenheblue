## 目录

- [[#一、两种后处理器概览]]
- [[#二、后处理器注册 BeanDefinition]]
    - [[#BeanDefinitionRegistryPostProcessor]]
- [[#三、Bean 工厂后处理器 - BeanFactoryPostProcessor]]
- [[#四、完善实例化流程图（加入后处理器）]]
- [[#五、自定义 @Component 扫描（示例）]]
- [[#六、Bean 后处理器 - BeanPostProcessor]]
    - [[#before / after 与中间操作的关系]]
- [[#七、案例：打印 Bean 方法执行前后时间]]
- [[#八、再次完善的实例化基本流程图]]
- [[#九、易错点提醒]]

---

> Spring 的后处理器是 Spring 对外**最重要的扩展点**，允许我们介入 Bean 的整个实例化流程，以实现：**动态注册 BeanDefinition、动态修改 BeanDefinition、动态修改 Bean**。

## 一、两种后处理器概览

| 类型 | 接口 | 作用时机 | 核心能力 |
| --- | --- | --- | --- |
| Bean 工厂后处理器 | BeanFactoryPostProcessor | BeanDefinition 注册后、Bean 实例化前 | 修改 BeanDefinition |
| └ 子接口 | BeanDefinitionRegistryPostProcessor | 更早执行 | 动态**注册** BeanDefinition |
| Bean 后处理器 | BeanPostProcessor | Bean 实例化后、初始化前后 | 动态修改 Bean 实例 |

## 二、后处理器注册 BeanDefinition

### BeanDefinitionRegistryPostProcessor

- 是 `BeanFactoryPostProcessor` 的**子接口**，优先级更高，**先于** BeanFactoryPostProcessor 执行。
- 提供了 `postProcessBeanDefinitionRegistry()` 方法，可**动态注册** BeanDefinition。
- 典型用途：模拟 `@ComponentScan`，扫描指定包并注册带注解的类。

```java
public class MyBeanDefinitionRegistryPostProcessor implements BeanDefinitionRegistryPostProcessor {

    // 优先执行：动态注册 BeanDefinition
    @Override
    public void postProcessBeanDefinitionRegistry(BeanDefinitionRegistry registry) throws BeansException {
        AbstractBeanDefinition beanDefinition = BeanDefinitionBuilder
                .genericBeanDefinition(UserService.class)
                .getBeanDefinition();
        registry.registerBeanDefinition("userService", beanDefinition);
    }

    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) throws BeansException {
        // 可留空
    }
}
```

## 三、Bean 工厂后处理器 - BeanFactoryPostProcessor

- 在 BeanDefinition **全部注册完成后**、Bean **实例化之前**执行。
- 可获取并**修改**已注册的 BeanDefinition（如改类名、改属性、改作用域）。

```java
public class MyBeanFactoryPostProcessor implements BeanFactoryPostProcessor {
    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) throws BeansException {
        System.out.println("BeanFactoryPostProcessor 执行了...");
        // 动态修改 BeanDefinition
        BeanDefinition bd = beanFactory.getBeanDefinition("userDao");
        bd.setBeanClassName("com.example.UserDaoImpl");
    }
}
```

## 四、完善实例化流程图（加入后处理器）

```mermaid
graph TD
    A[加载 xml 配置文件] --> B[解析 <bean> 标签]
    B --> C[封装为 BeanDefinition]
    C --> D[注册到 beanDefinitionMap]
    D --> E[BeanDefinitionRegistryPostProcessor<br/>postProcessBeanDefinitionRegistry]
    E --> F[BeanFactoryPostProcessor<br/>postProcessBeanFactory]
    F --> G[反射实例化 Bean]
    G --> H[BeanPostProcessor<br/>postProcessBeforeInitialization]
    H --> I[初始化方法 init-method / afterPropertiesSet]
    I --> J[BeanPostProcessor<br/>postProcessAfterInitialization]
    J --> K[存入 singletonObjects 单例池]
    K --> L[getBean 返回]
```

## 五、自定义 @Component 扫描（示例）

利用 `BeanFactoryPostProcessor` / `BeanDefinitionRegistryPostProcessor` 扩展点，完成自定义 `@Component` 注册扫描：

```java
public class ComponentScanPostProcessor implements BeanDefinitionRegistryPostProcessor {
    @Override
    public void postProcessBeanDefinitionRegistry(BeanDefinitionRegistry registry) throws BeansException {
        // 1. 扫描指定包下的所有 class
        // 2. 判断类上是否有 @Component（含派生注解）注解
        // 3. 有则封装为 BeanDefinition 并注册
        AbstractBeanDefinition bd = BeanDefinitionBuilder
                .genericBeanDefinition(UserService.class)
                .getBeanDefinition();
        registry.registerBeanDefinition("userService", bd);
    }

    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) throws BeansException {
    }
}
```

## 六、Bean 后处理器 - BeanPostProcessor

> Bean 被实例化后，到最终缓存到 **singletonObjects 单例池**之前，中间还会经过 **Bean 初始化过程**。`BeanPostProcessor` 正是插入这一过程的接口。

- 提供两个方法，分别作用于**初始化方法前 / 后**：

| 方法 | 执行时机 |
| --- | --- |
| postProcessBeforeInitialization | 初始化方法（init-method）**之前** |
| postProcessAfterInitialization | 初始化方法（init-method）**之后**、入池之前 |

```java
public class MyBeanPostProcessor implements BeanPostProcessor {
    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) throws BeansException {
        System.out.println("before: " + beanName);
        return bean; // 必须返回 bean（可返回代理对象）
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String beanName) throws BeansException {
        System.out.println("after: " + beanName);
        return bean;
    }
}
```

### before / after 与中间操作的关系

- **before** → 【初始化方法：`afterPropertiesSet()` / `init-method`】 → **after**
- 中间夹着的就是 Bean 的**初始化操作**。
- 注意：返回值若替换为代理对象，就能在此实现 AOP（这也是 AOP 的底层原理之一）。

## 七、案例：打印 Bean 方法执行前后时间

```java
public class TimeLogBeanPostProcessor implements BeanPostProcessor {
    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) throws BeansException {
        System.out.println(beanName + " 初始化开始时间: " + new Date());
        return bean;
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String beanName) throws BeansException {
        System.out.println(beanName + " 初始化结束时间: " + new Date());
        return bean;
    }
}
```

## 八、再次完善的实例化基本流程图

```mermaid
graph TD
    A[加载 xml] --> B[解析 <bean>]
    B --> C[封装 BeanDefinition]
    C --> D[注册到 beanDefinitionMap]
    D --> E[BeanDefinitionRegistryPostProcessor]
    E --> F[BeanFactoryPostProcessor]
    F --> G[反射实例化 Bean]
    G --> H[postProcessBeforeInitialization]
    H --> I[init-method 初始化]
    I --> J[postProcessAfterInitialization]
    J --> K[singletonObjects 单例池]
    K --> L[getBean 返回]
```

## 九、易错点提醒

- **拼写易错**：`BeanDefinitionRegistryPostProcessor`（不是 postProcrssor）、`@Component`（不是 @cmponent）。
- **执行顺序固定**：BeanDefinitionRegistryPostProcessor → BeanFactoryPostProcessor → 实例化 → BeanPostProcessor.before → init → BeanPostProcessor.after。
- **两个后处理器作用对象不同**：工厂后处理器改的是「定义（BeanDefinition）」，Bean 后处理器改的是「实例（Bean）」。
- **BeanPostProcessor 必须返回对象**：返回 null 会导致后续拿不到 Bean。